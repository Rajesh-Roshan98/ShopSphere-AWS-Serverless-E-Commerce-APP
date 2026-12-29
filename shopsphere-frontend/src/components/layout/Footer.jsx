import { Cloud, ShieldCheck, Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p className="font-medium text-slate-700">
          ShopSphere &copy; {new Date().getFullYear()} — Built on AWS Serverless
        </p>
        <div className="flex flex-wrap items-center gap-5 text-xs">
          <span className="flex items-center gap-1.5">
            <Cloud className="h-3.5 w-3.5 text-indigo-600" /> S3 + CloudFront
          </span>
          <span className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-indigo-600" /> Lambda + DynamoDB + SQS
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" /> EventBridge + RDS MySQL
          </span>
        </div>
      </div>
    </footer>
  );
}