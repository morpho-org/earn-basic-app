/**
 * @fileoverview GraphQL Codegen Configuration for the Morpho Blue API SDK.
 * This configuration generates TypeScript types, React Apollo hooks, and BigInt field maps 
 * based on the remote GraphQL schema.
 */
import type { CodegenConfig } from "@graphql-codegen/cli";

// Assuming this constant points to the remote GraphQL API endpoint
import { BLUE_API_GRAPHQL_URL } from "@morpho-org/morpho-ts";

const config: CodegenConfig = {
    // --- 1. GENERAL CONFIGURATION ---
    overwrite: true,
    schema: BLUE_API_GRAPHQL_URL,
    // Target all .gql files in src/ that end with .query or .fragment
    documents: ["src/**/*.{query,fragment}.gql"], 

    // --- 2. GENERATION OUTPUT ---
    generates: {
        "src/": {
            // Generates files near the corresponding GraphQL operation file
            preset: "near-operation-file", 
            
            plugins: [
                "typescript-operations",
                "typescript-react-apollo",
                // Custom plugin for handling BigInt fields, necessary for serialization
                "./src/plugin/codegen/bigIntFieldMapGenerator.cjs", 
            ],
            
            presetConfig: {
                // Base types are imported from the external SDK package
                baseTypesPath: "~@morpho-org/blue-api-sdk", 
                folder: "__generated__",
            },
            
            config: {
                dedupeFragments: true,
                // Ensure fields are non-optional unless explicitly nullable in the schema
                avoidOptionals: { 
                    field: true,
                    inputValue: false,
                    defaultValue: true,
                },
                
                // --- SCALAR MAPPINGS (CRITICAL FOR BLOCKCHAIN DATA) ---
                // Maps GraphQL scalar types to specific TypeScript/runtime types (BigInt/string)
                scalars: {
                    BigInt: {
                        input: `Types.Scalars["BigInt"]["input"]`,
                        output: `Types.Scalars["BigInt"]["output"]`,
                    },
                    HexString: {
                        input: `Types.Scalars["HexString"]["input"]`,
                        output: `Types.Scalars["HexString"]["output"]`,
                    },
                    Address: {
                        input: `Types.Scalars["Address"]["input"]`,
                        output: `Types.Scalars["Address"]["output"]`,
                    },
                    MarketId: {
                        input: `Types.Scalars["MarketId"]["input"]`,
                        output: `Types.Scalars["MarketId"]["output"]`,
                    },
                },
            },
        },
    },
    
    // --- 3. POST-GENERATION HOOKS ---
    hooks: {
        // Automatically formats all generated files after writing
        afterAllFileWrite: ["prettier --write"], 
    },
};

export default config;
