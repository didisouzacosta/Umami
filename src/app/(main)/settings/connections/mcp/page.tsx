import type { Metadata } from 'next';
import { McpPage } from './McpPage';

export default function () {
  return <McpPage />;
}

export const metadata: Metadata = {
  title: 'MCP',
};
