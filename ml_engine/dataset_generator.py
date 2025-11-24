import random
import string
import pandas as pd
import os

# --- Configuration ---
NUM_SAMPLES = 5000  # Number of samples per category
OUTPUT_FILE = "dataset.csv"

# --- Positive Sample Generators (Secrets) ---

def generate_aws_access_key():
    return "AKIA" + "".join(random.choices(string.ascii_uppercase + string.digits, k=16))

def generate_aws_secret_key():
    return "".join(random.choices(string.ascii_letters + string.digits + "/+", k=40))

def generate_google_api_key():
    return "AIza" + "".join(random.choices(string.ascii_letters + string.digits + "_-", k=35))

def generate_generic_token():
    return "".join(random.choices(string.ascii_letters + string.digits, k=32))

def generate_private_key_header():
    return "-----BEGIN PRIVATE KEY-----"

def generate_stripe_key():
    return "sk_live_" + "".join(random.choices(string.ascii_letters + string.digits, k=24))

# --- Negative Sample Generators (Safe Code) ---

def generate_variable_declaration():
    var_names = ["count", "index", "user_id", "config", "data", "result", "temp"]
    return f"const {random.choice(var_names)} = {random.randint(0, 100)};"

def generate_import_statement():
    libs = ["react", "fs", "path", "axios", "numpy", "pandas"]
    return f"import {random.choice(libs)} from '{random.choice(libs)}';"

def generate_function_call():
    funcs = ["print", "console.log", "Math.max", "len", "str"]
    return f"{random.choice(funcs)}({random.randint(0, 100)})"

def generate_comment():
    comments = ["# TODO: Fix this", "// This is a comment", "/* Block comment */"]
    return random.choice(comments)

# --- Dataset Generation ---

def generate_dataset():
    data = []

    # Positive Samples
    for _ in range(NUM_SAMPLES):
        data.append({"text": f"AWS_ACCESS_KEY_ID = '{generate_aws_access_key()}'", "label": "AWS_ACCESS_KEY"})
        data.append({"text": f"AWS_SECRET_ACCESS_KEY = '{generate_aws_secret_key()}'", "label": "AWS_SECRET_KEY"})
        data.append({"text": f"GOOGLE_API_KEY = '{generate_google_api_key()}'", "label": "GOOGLE_API_KEY"})
        data.append({"text": f"STRIPE_KEY = '{generate_stripe_key()}'", "label": "STRIPE_KEY"})
        data.append({"text": f"private_key = '{generate_private_key_header()}'", "label": "PRIVATE_KEY"})

    # Negative Samples
    for _ in range(NUM_SAMPLES * 5): # More negative samples to balance
        data.append({"text": generate_variable_declaration(), "label": "SAFE"})
        data.append({"text": generate_import_statement(), "label": "SAFE"})
        data.append({"text": generate_function_call(), "label": "SAFE"})
        data.append({"text": generate_comment(), "label": "SAFE"})

    df = pd.DataFrame(data)
    df = df.sample(frac=1).reset_index(drop=True) # Shuffle
    df.to_csv(OUTPUT_FILE, index=False)
    print(f"Dataset generated with {len(df)} samples at {OUTPUT_FILE}")

if __name__ == "__main__":
    generate_dataset()
