'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/useUserStore';
import { 
  Award, 
  BookOpen, 
  HelpCircle, 
  ShieldCheck, 
  TrendingUp, 
  ExternalLink,
  ChevronRight,
  Database,
  Globe,
  Settings,
  ShieldAlert
} from 'lucide-react';
import { DOMAINS, DOMAIN_WEIGHTS } from '@/lib/analytics';

export default function AboutPage() {
  const router = useRouter();
  const { currentUser, isInitialized } = useUserStore();

  useEffect(() => {
    if (isInitialized && !currentUser) {
      router.push('/');
    }
  }, [currentUser, isInitialized, router]);

  if (!isInitialized || !currentUser) {
    return (
      <div className="flex flex-1 items-center justify-center p-12">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="text-sm font-medium text-muted">Loading Exam Guide...</span>
        </div>
      </div>
    );
  }

  const domainDescriptions = [
    {
      name: 'Domain 1: Cloud Concepts',
      weight: '24%',
      focus: 'AWS Cloud value proposition, cloud economics, basic cloud architecture design principles, and shared responsibility model concepts.'
    },
    {
      name: 'Domain 2: Security and Compliance',
      weight: '30%',
      focus: 'AWS IAM user management, shared responsibility model in detail, security checks/Advisor, encryption keys (KMS), and threat monitoring (GuardDuty).'
    },
    {
      name: 'Domain 3: Cloud Technology and Services',
      weight: '34%',
      focus: 'AWS Global Infrastructure (Regions, AZs, Edge), core compute services (EC2, ECS, Lambda), storage options (S3, EBS, EFS), and management/governance tools.'
    },
    {
      name: 'Domain 4: Billing, Pricing, and Support',
      weight: '12%',
      focus: 'AWS Organizations consolidated billing, Pricing Calculator, Budgets, Support plans differences (Basic, Developer, Business, Enterprise), and TAM roles.'
    }
  ];

  const cheatSheet = [
    {
      category: 'Compute & Deployment',
      icon: Settings,
      services: [
        { name: 'Amazon EC2', desc: 'Resizable virtual servers (IaaS) for any workload.' },
        { name: 'AWS Lambda', desc: 'Serverless execution of event-driven functions.' },
        { name: 'AWS Elastic Beanstalk', desc: 'Platform-as-a-Service (PaaS) to deploy web apps easily.' },
        { name: 'Amazon ECS / EKS', desc: 'Managed container services for Docker / Kubernetes.' }
      ]
    },
    {
      category: 'Storage',
      icon: Database,
      services: [
        { name: 'Amazon S3', desc: 'Highly durable and scalable object storage for files.' },
        { name: 'Amazon EBS', desc: 'Persistent block-level storage volumes for EC2.' },
        { name: 'Amazon EFS', desc: 'Shared network file system for multiple EC2 servers.' },
        { name: 'Amazon S3 Glacier', desc: 'Ultra low-cost archival storage with retrieval delay.' }
      ]
    },
    {
      category: 'Databases',
      icon: Database,
      services: [
        { name: 'Amazon RDS', desc: 'Fully managed relational databases (MySQL, Postgres).' },
        { name: 'Amazon Aurora', desc: 'AWS proprietary database compatible with MySQL & Postgres.' },
        { name: 'Amazon DynamoDB', desc: 'Fully managed serverless NoSQL key-value database.' },
        { name: 'Amazon Redshift', desc: 'Petabyte-scale managed data warehouse for analytics.' }
      ]
    },
    {
      category: 'Networking',
      icon: Globe,
      services: [
        { name: 'Amazon VPC', desc: 'Isolated virtual network to launch AWS resources safely.' },
        { name: 'Amazon Route 53', desc: 'Highly available domain name system (DNS) web service.' },
        { name: 'Amazon CloudFront', desc: 'Content delivery network (CDN) to cache web files globally.' },
        { name: 'AWS Direct Connect', desc: 'Dedicated physical private line bypassing the public internet.' }
      ]
    },
    {
      category: 'Security & Auditing',
      icon: ShieldCheck,
      services: [
        { name: 'AWS IAM', desc: 'Manage access controls and permissions for AWS resources.' },
        { name: 'AWS Artifact', desc: 'On-demand compliance and security report download portal.' },
        { name: 'Amazon GuardDuty', desc: 'AI threat detection that monitors logs for breaches.' },
        { name: 'Amazon Inspector', desc: 'Automated vulnerability scanner for EC2 and containers.' }
      ]
    }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 flex-1 w-full">
      
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
          <Award className="h-8 w-8 text-indigo-500" />
          About CLF-C02 Exam
        </h2>
        <p className="text-muted text-sm sm:text-base max-w-3xl">
          The AWS Certified Cloud Practitioner (CLF-C02) validates an overall understanding of the AWS Cloud platform, independent of specific technical roles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (Exam specs + Domain weightings) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Specs Card */}
          <div className="glass p-6 sm:p-8 rounded-2xl border border-border shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-500" />
              Exam Specifications
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="bg-muted-bg/50 p-4 rounded-xl border border-border">
                <span className="text-[10px] text-muted font-bold uppercase tracking-wider block">Format</span>
                <span className="text-sm font-extrabold text-foreground">65 Qs</span>
              </div>
              <div className="bg-muted-bg/50 p-4 rounded-xl border border-border">
                <span className="text-[10px] text-muted font-bold uppercase tracking-wider block">Time Limit</span>
                <span className="text-sm font-extrabold text-foreground">90 Mins</span>
              </div>
              <div className="bg-muted-bg/50 p-4 rounded-xl border border-border">
                <span className="text-[10px] text-muted font-bold uppercase tracking-wider block">Passing Score</span>
                <span className="text-sm font-extrabold text-foreground">700 / 1000</span>
              </div>
              <div className="bg-muted-bg/50 p-4 rounded-xl border border-border">
                <span className="text-[10px] text-muted font-bold uppercase tracking-wider block">Cost</span>
                <span className="text-sm font-extrabold text-foreground">$100 USD</span>
              </div>
            </div>

            <p className="text-sm text-muted leading-relaxed">
              The exam contains two types of questions: multiple choice (one correct option out of four) and multiple response (two or more correct options out of five or more). Our simulator currently models the standard multiple-choice format, which constitutes the majority of test items.
            </p>
          </div>

          {/* Domain weights descriptions */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-foreground">Exam Cognitive Domains</h3>
            
            <div className="space-y-3">
              {domainDescriptions.map((dom) => (
                <div key={dom.name} className="glass p-5 rounded-xl border border-border flex flex-col sm:flex-row justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-foreground">{dom.name}</h4>
                    <p className="text-xs text-muted leading-relaxed">{dom.focus}</p>
                  </div>
                  <div className="shrink-0 flex items-center justify-center bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-black text-lg h-12 w-16 rounded-xl">
                    {dom.weight}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Cheat Sheet Sidebar (Right Column) */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-500" />
            Core AWS Service Guide
          </h3>

          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 border-r border-border/10">
            {cheatSheet.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.category} className="glass p-5 rounded-2xl border border-border space-y-3 shadow-sm">
                  <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Icon className="h-4 w-4" />
                    {cat.category}
                  </span>
                  <div className="divide-y divide-border/60 space-y-3">
                    {cat.services.map((svc) => (
                      <div key={svc.name} className="pt-3 first:pt-0 space-y-1">
                        <span className="font-bold text-xs text-foreground block">{svc.name}</span>
                        <p className="text-xs text-muted leading-relaxed">{svc.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Official AWS Exam page link */}
          <a
            href="https://aws.amazon.com/certification/certified-cloud-practitioner/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all"
          >
            Official AWS Exam Guide
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

      </div>

    </div>
  );
}
