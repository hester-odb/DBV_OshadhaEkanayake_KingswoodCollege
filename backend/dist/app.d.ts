import { Express } from 'express';
import { ServerConfig } from './config/ServerConfig.js';
/**
 * Composes and encapsulates the RESILIA Express application graph.
 */
export declare function createApp(config?: ServerConfig): Express;
