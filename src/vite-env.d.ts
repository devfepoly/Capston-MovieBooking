// Environment variables type definitions
interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_TOKEN_CYBERSOFT: string;
    // Add more env variables as needed
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
