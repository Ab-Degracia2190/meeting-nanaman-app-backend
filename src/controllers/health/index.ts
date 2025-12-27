import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

/**
 * Health Check Controller
 * Serves a fancy HTML page to show API is running
 */
export class HealthController {
  async healthCheck(req: Request, res: Response) {
    try {
      // Get the path to the HTML file
       const htmlPath = path.join(__dirname, '../../../public/health.html');
      
      // Read the HTML file
      const htmlContent = fs.readFileSync(htmlPath, 'utf8');
      
      // Set appropriate headers
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      
      // Send the HTML content
      res.status(200).send(htmlContent);
    } catch (error) {
      console.error('Health check error:', error);
      
      // If HTML file not found, return simple JSON response
      res.status(500).json({
        status: 'error',
        message: 'Health check page unavailable',
        timestamp: new Date().toISOString(),
        api: 'Inventory Management System',
        version: '1.0.0'
      });
    }
  }
}

export default HealthController;