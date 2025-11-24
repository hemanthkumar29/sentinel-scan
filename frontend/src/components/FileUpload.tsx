import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { Upload, File, Folder, Loader2 } from 'lucide-react';

interface FileUploadProps {
    onScanComplete: (results: any) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onScanComplete }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [uploadType, setUploadType] = useState<'file' | 'project'>('file');

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleUpload(e.dataTransfer.files[0]);
        }
    }, []);

    const handleUpload = async (file: File) => {
        setIsScanning(true);
        const formData = new FormData();
        formData.append('file', file);

        const endpoint = uploadType === 'file'
            ? 'http://localhost:8000/scan/file'
            : 'http://localhost:8000/scan/project';

        try {
            const response = await axios.post(endpoint, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            onScanComplete(response.data);
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Error scanning file. Please try again.');
        } finally {
            setIsScanning(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
                <div className="p-1">
                    <div className="flex p-1 bg-slate-100/80 rounded-xl">
                        <button
                            onClick={() => setUploadType('file')}
                            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center ${uploadType === 'file'
                                ? 'bg-white text-blue-600 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            <File className="w-4 h-4 mr-2" /> Scan Single File
                        </button>
                        <button
                            onClick={() => setUploadType('project')}
                            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center ${uploadType === 'project'
                                ? 'bg-white text-blue-600 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            <Folder className="w-4 h-4 mr-2" /> Scan Project (Zip)
                        </button>
                    </div>
                </div>

                <div className="p-8">
                    <div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${isDragging
                            ? 'border-blue-500 bg-blue-50/50 scale-[1.02]'
                            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50/50'
                            }`}
                    >
                        {isScanning ? (
                            <div className="flex flex-col items-center animate-fade-in">
                                <div className="relative mb-4">
                                    <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
                                    <div className="relative bg-white p-4 rounded-full shadow-sm">
                                        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                    </div>
                                </div>
                                <p className="text-lg font-semibold text-slate-800">Scanning your code...</p>
                                <p className="text-slate-500 text-sm mt-1">Our AI is analyzing patterns</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center cursor-pointer group">
                                <div className="bg-blue-50 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <Upload className="w-8 h-8 text-blue-600" />
                                </div>
                                <p className="text-lg font-semibold text-slate-700 mb-2">
                                    Drag & Drop your {uploadType === 'file' ? 'file' : 'zip archive'} here
                                </p>
                                <p className="text-slate-500 mb-6 text-sm">
                                    Supports {uploadType === 'file' ? 'all code files' : '.zip archives'}
                                </p>
                                <label className="bg-slate-900 text-white px-8 py-3 rounded-xl hover:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer font-medium">
                                    Browse Files
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => e.target.files && handleUpload(e.target.files[0])}
                                        accept={uploadType === 'file' ? '.py,.js,.ts,.java,.c,.cpp,.go,.rs,.php,.env,.json,.yaml,.xml' : '.zip'}
                                    />
                                </label>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FileUpload;
