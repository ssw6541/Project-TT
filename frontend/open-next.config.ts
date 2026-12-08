import { defineCloudflareConfig } from '@opennextjs/cloudflare';
// No incremental cache or remote storage binding is enabled for visibility-sensitive content.
export default defineCloudflareConfig();
