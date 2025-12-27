import { Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { runSeeders } from '../../database/seeder';

export class ModulesController {
  async getModules(req: Request, res: Response) {
    try {
      // Try multiple possible paths for modules.json
      let modulesPath: string | undefined;
      
      // List of possible paths to check
      const possiblePaths = [
        // Development path
        path.join(__dirname, '../data/modules.json'),
        // Production path (when called from user-api)
        path.join(__dirname, '../../data/modules.json'),
        // Alternative production path
        path.join(__dirname, '../../../backend/src/data/modules.json'),
        // Relative to backend project root
        path.join(process.cwd(), 'src/data/modules.json'),
        // Relative to backend project root (dist)
        path.join(process.cwd(), 'dist/data/modules.json'),
        // Absolute path fallback
        '/Users/abdegracia/aldrin-degracia/code/rnd/inventory-management-system/backend/src/data/modules.json'
      ];
      
      // Find the first existing path
      for (const testPath of possiblePaths) {
        if (fs.existsSync(testPath)) {
          modulesPath = testPath;
          break;
        }
      }
      
      if (!modulesPath) {
        throw new Error('modules.json file not found in any expected location');
      }
      
      const modulesData = JSON.parse(fs.readFileSync(modulesPath, 'utf-8'));
      
      res.json({
        success: true,
        data: modulesData
      });
    } catch (error) {
      console.error('Error reading modules data:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to load modules data',
        error: String(error)
      });
    }
  }

  async runSeeders(req: Request, res: Response) {
    try {
      console.log('Running seeders via API call...');
      await runSeeders();
      
      res.json({
        success: true,
        message: 'Seeders executed successfully'
      });
    } catch (error) {
      console.error('Error running seeders:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to run seeders',
        error: String(error)
      });
    }
  }
}