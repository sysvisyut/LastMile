import { zoneRepository } from './zone.repository';
import { ConflictError, NotFoundError, ForbiddenError } from '@/shared/errors/http-errors';
import type { CreateZoneDto, UpdateZoneDto, AssignAreasDto } from './zone.dto';

export class ZoneService {
  async createZone(data: CreateZoneDto) {
    const existing = await zoneRepository.findByName(data.name);
    if (existing && !existing.deletedAt) {
      throw new ConflictError(`Zone with name '${data.name}' already exists`);
    }

    return zoneRepository.createZone(data);
  }

  async getZoneById(id: string) {
    const zone = await zoneRepository.findById(id);
    if (!zone || zone.deletedAt) {
      throw new NotFoundError('Zone not found');
    }
    return zone;
  }

  async listZones() {
    return zoneRepository.findAllZones();
  }

  async updateZone(id: string, data: UpdateZoneDto) {
    const zone = await this.getZoneById(id);

    if (data.name && data.name !== zone.name) {
      const existing = await zoneRepository.findByName(data.name);
      if (existing && existing.id !== id && !existing.deletedAt) {
        throw new ConflictError(`Zone with name '${data.name}' already exists`);
      }
    }

    return zoneRepository.updateZone(id, data);
  }

  async deleteZone(id: string) {
    const zone = await this.getZoneById(id);

    if (zone.areas.length > 0) {
      throw new ForbiddenError('Cannot delete zone with assigned areas. Remove areas first.');
    }

    if (zone._count.agents > 0) {
      throw new ForbiddenError('Cannot delete zone with assigned agents. Reassign agents first.');
    }

    return zoneRepository.softDeleteZone(id);
  }

  async assignAreas(zoneId: string, data: AssignAreasDto) {
    // Validate zone exists
    await this.getZoneById(zoneId);

    // Validate global uniqueness of postal codes
    const postalCodes = data.areas.map((a) => a.postalCode);
    const existingAreas = await zoneRepository.checkPostalCodesExist(postalCodes);

    if (existingAreas.length > 0) {
      const conflicts = existingAreas.map((a) => a.postalCode).join(', ');
      throw new ConflictError(`Postal codes already assigned to zones: ${conflicts}`);
    }

    await zoneRepository.assignAreas(zoneId, data.areas);

    // Return updated zone
    return this.getZoneById(zoneId);
  }

  async removeArea(zoneId: string, areaId: string) {
    const zone = await this.getZoneById(zoneId);

    const areaExists = zone.areas.some((a) => a.id === areaId);
    if (!areaExists) {
      throw new NotFoundError('Area not found in this zone');
    }

    await zoneRepository.removeArea(areaId);
    return this.getZoneById(zoneId);
  }
}

export const zoneService = new ZoneService();
