import React from 'react';
import { AlertTriangle, CheckCircle, FileText, Download } from 'lucide-react';

interface ScanResult {
    file: string;
    line: number;
    secret_type: string;
    confidence: number;
    code_line: string;
    recommendation: string;
}

interface DashboardProps {
    results: ScanResult[];
    scanId: string;
}

const Dashboard: React.FC<DashboardProps> = ({ results, scanId }) => {
    const highRiskCount = results.filter(r => r.confidence > 0.8).length;

    const downloadReport = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `scan_report_${scanId}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    return (
        <div className="w-full max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Issues</h3>
                        <div className="bg-blue-50 p-2 rounded-lg">
                            <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                    </div>
                    <p className="text-4xl font-bold text-slate-900">{results.length}</p>
                    <p className="text-sm text-slate-500 mt-2">Detected in this scan</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">High Risk</h3>
                        <div className="bg-red-50 p-2 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                    </div>
                    <p className="text-4xl font-bold text-slate-900">{highRiskCount}</p>
                    <p className="text-sm text-slate-500 mt-2">Immediate attention required</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Status</h3>
                        <div className="bg-green-50 p-2 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                    </div>
                    <p className="text-xl font-bold text-green-600">Scan Completed</p>
                    <p className="text-sm text-slate-500 mt-2">Analysis finished successfully</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center">
                        <span className="w-1.5 h-6 bg-blue-600 rounded-full mr-3"></span>
                        Detailed Findings
                    </h2>
                    <button
                        onClick={downloadReport}
                        className="flex items-center px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl transition-all duration-200 font-medium shadow-sm hover:shadow"
                    >
                        <Download className="w-4 h-4 mr-2" /> Export Report
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Severity</th>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Location</th>
                                <th className="px-6 py-4">Snippet</th>
                                <th className="px-6 py-4">Recommendation</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {results.map((result, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${result.confidence > 0.8
                                            ? 'bg-red-50 text-red-700 border-red-100'
                                            : 'bg-amber-50 text-amber-700 border-amber-100'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${result.confidence > 0.8 ? 'bg-red-500' : 'bg-amber-500'}`}></span>
                                            {result.confidence > 0.8 ? 'CRITICAL' : 'WARNING'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-900">{result.secret_type}</td>
                                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                                        <div className="flex flex-col">
                                            <span className="font-medium text-slate-700">{result.file}</span>
                                            <span>Line {result.line}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <code className="bg-slate-100 px-3 py-1.5 rounded-lg text-xs text-red-600 font-mono block w-64 truncate border border-slate-200 group-hover:border-slate-300 transition-colors">
                                            {result.code_line}
                                        </code>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600">
                                        {result.recommendation}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {results.length === 0 && (
                        <div className="p-16 text-center">
                            <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-8 h-8 text-green-500" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1">Clean Scan!</h3>
                            <p className="text-slate-500">No secrets or vulnerabilities were detected in your code.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
