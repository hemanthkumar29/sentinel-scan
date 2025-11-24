import torch
from torch.utils.data import DataLoader, Dataset
from transformers import DistilBertTokenizer
from sklearn.model_selection import train_test_split
import pandas as pd
from model import SecretDetector
import os

# --- Configuration ---
BATCH_SIZE = 16
EPOCHS = 3
LEARNING_RATE = 2e-5
MODEL_PATH = "secret_detector.pth"
DATASET_FILE = "dataset.csv"

class CodeDataset(Dataset):
    def __init__(self, texts, labels, tokenizer, max_len=128):
        self.texts = texts
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_len = max_len

    def __len__(self):
        return len(self.texts)

    def __getitem__(self, item):
        text = str(self.texts[item])
        label = self.labels[item]

        encoding = self.tokenizer.encode_plus(
            text,
            add_special_tokens=True,
            max_length=self.max_len,
            return_token_type_ids=False,
            padding='max_length',
            truncation=True,
            return_attention_mask=True,
            return_tensors='pt',
        )

        return {
            'input_ids': encoding['input_ids'].flatten(),
            'attention_mask': encoding['attention_mask'].flatten(),
            'labels': torch.tensor(label, dtype=torch.long)
        }

def train():
    if not os.path.exists(DATASET_FILE):
        print("Dataset not found. Run dataset_generator.py first.")
        return

    df = pd.read_csv(DATASET_FILE)
    
    # Simple binary classification for now: Secret vs Safe
    # In a real scenario, we would map specific labels to integers
    label_map = {label: 1 if label != "SAFE" else 0 for label in df['label'].unique()}
    df['label_id'] = df['label'].map(label_map)

    tokenizer = DistilBertTokenizer.from_pretrained('distilbert-base-uncased')
    
    train_df, val_df = train_test_split(df, test_size=0.1)
    
    train_dataset = CodeDataset(train_df['text'].to_numpy(), train_df['label_id'].to_numpy(), tokenizer)
    val_dataset = CodeDataset(val_df['text'].to_numpy(), val_df['label_id'].to_numpy(), tokenizer)
    
    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = SecretDetector(num_labels=2)
    model = model.to(device)
    
    optimizer = torch.optim.AdamW(model.parameters(), lr=LEARNING_RATE)
    criterion = torch.nn.CrossEntropyLoss()

    for epoch in range(EPOCHS):
        model.train()
        total_loss = 0
        for batch in train_loader:
            input_ids = batch['input_ids'].to(device)
            attention_mask = batch['attention_mask'].to(device)
            labels = batch['labels'].to(device)

            optimizer.zero_grad()
            outputs = model(input_ids, attention_mask)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            total_loss += loss.item()
        
        print(f"Epoch {epoch+1}/{EPOCHS}, Loss: {total_loss/len(train_loader)}")

    torch.save(model.state_dict(), MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

if __name__ == "__main__":
    train()
