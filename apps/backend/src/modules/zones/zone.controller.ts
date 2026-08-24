import type { Request, Response } from 'express';
import { zoneService } from './zone.service';
import { sendSuccess, sendCreated } from '@/shared/utils/response.util';
import { CreateZoneSchema, UpdateZoneSchema, AssignAreasSchema } from './zone.dto';

export class ZoneController {
  async createZone(req: Request, res: Response) {
    const data = CreateZoneSchema.parse(req.body);
    const zone = await zoneService.createZone(data);
    sendCreated(res, zone, 'Zone created successfully');
  }

  async getZones(_req: Request, res: Response) {
    const zones = await zoneService.listZones();
    sendSuccess(res, zones);
  }

  async getZone(req: Request, res: Response) {
    const zone = await zoneService.getZoneById(req.params.id);
    sendSuccess(res, zone);
  }

  async updateZone(req: Request, res: Response) {
    const data = UpdateZoneSchema.parse(req.body);
    const zone = await zoneService.updateZone(req.params.id, data);
    sendSuccess(res, zone, 'Zone updated successfully');
  }

  async deleteZone(req: Request, res: Response) {
    await zoneService.deleteZone(req.params.id);
    sendSuccess(res, null, 'Zone deleted successfully');
  }

  async assignAreas(req: Request, res: Response) {
    const data = AssignAreasSchema.parse(req.body);
    const zone = await zoneService.assignAreas(req.params.id, data);
    sendSuccess(res, zone, 'Areas assigned successfully');
  }

  async removeArea(req: Request, res: Response) {
    const zone = await zoneService.removeArea(req.params.id, req.params.areaId);
    sendSuccess(res, zone, 'Area removed successfully');
  }
}

export const zoneController = new ZoneController();
