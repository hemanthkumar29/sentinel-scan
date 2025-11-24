import { useState } from 'react';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import { ShieldCheck } from 'lucide-react';

function App() {
    const [scanResults, setScanResults] = useState<any>(null);

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900 flex flex-col">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-3 group cursor-pointer">
                        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all duration-300 transform group-hover:scale-105">
                            <ShieldCheck className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                            Sentinel<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Scan</span>
                        </h1>
                    </div>
                    <div className="flex items-center space-x-6">
                        <a href="#" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Documentation</a>
                        <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                            GitHub
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 py-16 px-4 sm:px-6 lg:px-8">
                {!scanResults ? (
                    <div className="max-w-4xl mx-auto animate-fade-in">
                        <div className="text-center mb-16 space-y-6">
                            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                                <span className="w-2 h-2 bg-blue-600 rounded-full mr-2 animate-pulse"></span>
                                AI-Powered Security
                            </div>
                            <h2 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight animate-slide-up" style={{ animationDelay: '0.2s' }}>
                                Detect Secrets <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                                    Before They Leak
                                </span>
                            </h2>
                            <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '0.3s' }}>
                                Secure your codebase with our advanced hybrid detection engine.
                                Scan for API keys, passwords, and tokens with 99.9% accuracy.
                            </p>
                        </div>

                        <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
                            <FileUpload onScanComplete={(data) => setScanResults(data)} />
                        </div>

                        {/* Features Grid */}
                        <div className="grid md:grid-cols-3 gap-8 mt-24 animate-slide-up" style={{ animationDelay: '0.5s' }}>
                            {[
                                { title: "Real-time Scanning", desc: "Instant feedback on your code security." },
                                { title: "ML-Powered", desc: "Advanced AI models to reduce false positives." },
                                { title: "Secure by Design", desc: "Your code never leaves your local environment." }
                            ].map((feature, i) => (
                                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                                    <h3 className="font-bold text-slate-900 mb-2">{feature.title}</h3>
                                    <p className="text-slate-600">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8 animate-fade-in">
                        <div className="max-w-7xl mx-auto px-4">
                            <button
                                onClick={() => setScanResults(null)}
                                className="group flex items-center text-slate-600 hover:text-blue-600 font-medium transition-colors"
                            >
                                <span className="bg-slate-100 p-2 rounded-lg mr-3 group-hover:bg-blue-50 transition-colors">
                                    ←
                                </span>
                                Start New Scan
                            </button>
                        </div>
                        <Dashboard results={scanResults.results} scanId={scanResults.scan_id} />
                    </div>
                )}
            </main>

            <footer className="mt-auto bg-white border-t border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-3 text-center sm:text-left sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500">
                        © 2025 Sentinel Scan. Crafted by Hemanth Kumar Chandaka. All rights reserved.
                    </p>
                    <div className="flex justify-center sm:justify-end gap-6 text-sm text-slate-500">
                        <a href="#" className="hover:text-blue-600 transition-colors">Privacy</a>
                        <a href="#" className="hover:text-blue-600 transition-colors">Terms</a>
                        <a href="#" className="hover:text-blue-600 transition-colors">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default App;
