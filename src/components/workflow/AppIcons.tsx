import React from 'react';
import { WorkflowNodeType } from '@/lib/workflowTypes';

export const GoogleSheetsIcon: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <path
      d="M37 42H11C9.34315 42 8 40.6569 8 39V9C8 7.34315 9.34315 6 11 6H29L40 17V39C40 40.6569 38.6569 42 37 42Z"
      fill="#0F9D58"
    />
    <path d="M29 6L40 17H31C29.8954 17 29 16.1046 29 15V6Z" fill="#87CEAC" />
    <path
      d="M14 23H34V35H14V23ZM14 27H34M14 31H34M20 23V35M28 23V35"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const GmailIcon: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <rect width="48" height="48" rx="10" fill="#ffffff" fillOpacity="0.05" />
    <path
      d="M10 14.5C10 13.12 11.12 12 12.5 12H15V24L10 20.25V14.5Z"
      fill="#4285F4"
    />
    <path
      d="M38 14.5C38 13.12 36.88 12 35.5 12H33V24L38 20.25V14.5Z"
      fill="#34A853"
    />
    <path
      d="M33 12L24 18.75L15 12H12.5C11.12 12 10 13.12 10 14.5V16L24 26.5L38 16V14.5C38 13.12 36.88 12 35.5 12H33Z"
      fill="#EA4335"
    />
    <path
      d="M10 33.5C10 34.88 11.12 36 12.5 36H15V24L10 20.25V33.5Z"
      fill="#FBBC04"
    />
    <path
      d="M33 36H35.5C36.88 36 38 34.88 38 33.5V20.25L33 24V36Z"
      fill="#34A853"
    />
  </svg>
);

export const WebhookApiIcon: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <circle cx="24" cy="24" r="20" fill="url(#api-grad)" />
    <path
      d="M24 12V18M24 30V36M12 24H18M30 24H36M16 16L20 20M28 28L32 32M32 16L28 20M20 28L16 32"
      stroke="#00F2FE"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <circle cx="24" cy="24" r="5" fill="#4FACFE" stroke="#FFFFFF" strokeWidth="2" />
    <defs>
      <linearGradient id="api-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4FACFE" />
        <stop offset="1" stopColor="#00F2FE" />
      </linearGradient>
    </defs>
  </svg>
);

export const DiscordIcon: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <rect width="48" height="48" rx="12" fill="#5865F2" />
    <path
      d="M33.5 16C31.5 15.1 29.3 14.4 27 14.1C26.7 14.6 26.4 15.3 26.2 15.8C23.7 15.4 21.2 15.4 18.7 15.8C18.5 15.3 18.2 14.6 17.9 14.1C15.6 14.4 13.4 15.1 11.4 16C7.4 22 6.3 27.8 6.8 33.6C9.5 35.6 12 36.8 14.5 37.6C15.1 36.8 15.6 35.9 16.1 35C15.2 34.6 14.3 34.2 13.5 33.6C13.7 33.4 13.9 33.3 14.1 33.1C19 35.4 24.3 35.4 29.2 33.1C29.4 33.3 29.6 33.4 29.8 33.6C29 34.2 28.1 34.6 27.2 35C27.7 35.9 28.2 36.8 28.8 37.6C31.3 36.8 33.9 35.6 36.5 33.6C37.2 26.8 35.3 21 33.5 16ZM16.8 29.8C15.3 29.8 14 28.4 14 26.7C14 25 15.2 23.6 16.8 23.6C18.4 23.6 19.6 25 19.6 26.7C19.6 28.4 18.3 29.8 16.8 29.8ZM28.2 29.8C26.7 29.8 25.4 28.4 25.4 26.7C25.4 25 26.6 23.6 28.2 23.6C29.8 23.6 31 25 31 26.7C31 28.4 29.8 29.8 28.2 29.8Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const SlackIcon: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <rect width="48" height="48" rx="12" fill="#4A154B" />
    <path
      d="M16 26.5C14.6 26.5 13.5 25.4 13.5 24C13.5 22.6 14.6 21.5 16 21.5H18.5V24C18.5 25.4 17.4 26.5 16 26.5Z"
      fill="#E01E5A"
    />
    <path
      d="M20 21.5C21.4 21.5 22.5 22.6 22.5 24V30C22.5 31.4 21.4 32.5 20 32.5C18.6 32.5 17.5 31.4 17.5 30V24C17.5 22.6 18.6 21.5 20 21.5Z"
      fill="#E01E5A"
    />
    <path
      d="M21.5 16C21.5 14.6 22.6 13.5 24 13.5C25.4 13.5 26.5 14.6 26.5 16V18.5H24C22.6 18.5 21.5 17.4 21.5 16Z"
      fill="#36C5F0"
    />
    <path
      d="M26.5 20C26.5 21.4 25.4 22.5 24 22.5H18C16.6 22.5 15.5 21.4 15.5 20C15.5 18.6 16.6 17.5 18 17.5H24C25.4 17.5 26.5 18.6 26.5 20Z"
      fill="#36C5F0"
    />
    <path
      d="M32 21.5C33.4 21.5 34.5 22.6 34.5 24C34.5 25.4 33.4 26.5 32 26.5H29.5V24C29.5 22.6 30.6 21.5 32 21.5Z"
      fill="#2EB67D"
    />
    <path
      d="M28 26.5C26.6 26.5 25.5 25.4 25.5 24V18C25.5 16.6 26.6 15.5 28 15.5C29.4 15.5 30.5 16.6 30.5 18V24C30.5 25.4 29.4 26.5 28 26.5Z"
      fill="#2EB67D"
    />
    <path
      d="M26.5 32C26.5 33.4 25.4 34.5 24 34.5C22.6 34.5 21.5 33.4 21.5 32V29.5H24C25.4 29.5 26.5 30.6 26.5 32Z"
      fill="#ECB22E"
    />
    <path
      d="M21.5 28C21.5 26.6 22.6 25.5 24 25.5H30C31.4 25.5 32.5 26.6 32.5 28C32.5 29.4 31.4 30.5 30 30.5H24C22.6 30.5 21.5 29.4 21.5 28Z"
      fill="#ECB22E"
    />
  </svg>
);

export const FilterAppIcon: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <circle cx="24" cy="24" r="20" fill="url(#filter-grad)" />
    <path
      d="M14 15H34L26 25V33L22 35V25L14 15Z"
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="filter-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F59E0B" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
  </svg>
);

export const TransformAppIcon: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <circle cx="24" cy="24" r="20" fill="url(#trans-grad)" />
    <path
      d="M15 18H33M15 18L19 14M15 18L19 22M33 30H15M33 30L29 26M33 30L29 34"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="trans-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#10B981" />
        <stop offset="1" stopColor="#059669" />
      </linearGradient>
    </defs>
  </svg>
);

export const AiSparkleIcon: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <circle cx="24" cy="24" r="20" fill="url(#ai-grad)" />
    <path
      d="M24 13L26.5 21.5L35 24L26.5 26.5L24 35L21.5 26.5L13 24L21.5 21.5L24 13Z"
      fill="#FFFFFF"
    />
    <path d="M33 13L34 16L37 17L34 18L33 21L32 18L29 17L32 16L33 13Z" fill="#FDE047" />
    <defs>
      <linearGradient id="ai-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8B5CF6" />
        <stop offset="1" stopColor="#6366F1" />
      </linearGradient>
    </defs>
  </svg>
);

export const getAppIcon = (type: WorkflowNodeType, size = 32) => {
  switch (type) {
    case 'trigger_sheet':
      return <GoogleSheetsIcon size={size} />;
    case 'action_gmail':
      return <GmailIcon size={size} />;
    case 'action_webhook':
      return <WebhookApiIcon size={size} />;
    case 'filter_condition':
      return <FilterAppIcon size={size} />;
    case 'transform_data':
      return <TransformAppIcon size={size} />;
    case 'action_discord_slack':
      return <DiscordIcon size={size} />;
    default:
      return <WebhookApiIcon size={size} />;
  }
};
