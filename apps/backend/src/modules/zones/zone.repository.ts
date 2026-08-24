import { prisma } from '@/lib/prisma';
import type { Prisma, Zone, Area } from '@prisma/client';
import type { CreateZoneDto, UpdateZoneDto, AreaDto } from './zone.dto';

export class ZoneRepository {
  async createZone(data: CreateZoneDto): Promise<Zone> {
    return prisma.zone.create({
      data: {
        name: data.name,
        isActive: true,
      },
    });
  }

  async findByName(name: string): Promise<Zone | null> {
    return prisma.zone.findUnique({
      where: { name },
    });
  }

  async findById(id: string) {
    return prisma.zone.findUnique({
      where: { id },
      include: {
        areas: true,
        _count: {
          select: { agents: true },
        },
      },
    });
  }

  async findAllZones() {
    return prisma.zone.findMany({
      where: { deletedAt: null },
      include: {
        areas: true,
        _count: {
          select: { agents: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateZone(id: string, data: UpdateZoneDto): Promise<Zone> {
    return prisma.zone.update({
      where: { id },
      data,
    });
  }

  async softDeleteZone(id: string): Promise<Zone> {
    return prisma.zone.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  }

  async checkPostalCodesExist(postalCodes: string[]): Promise<Area[]> {
    return prisma.area.findMany({
      where: {
        postalCode: { in: postalCodes },
      },
    });
  }

  async assignAreas(zoneId: string, areas: AreaDto[]): Promise<Prisma.BatchPayload> {
    return prisma.area.createMany({
      data: areas.map((area) => ({
        zoneId,
        name: area.name,
        postalCode: area.postalCode,
      })),
      skipDuplicates: true,
    });
  }

  async removeArea(areaId: string): Promise<Area> {
    return prisma.area.delete({
      where: { id: areaId },
    });
  }
}

export const zoneRepository = new ZoneRepository();
