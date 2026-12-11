// packages
import type { Request, Response } from 'express';

// services
import { EventService } from '../services/event.ts';

// constants
import { UUID_PATTERN } from '../core/constants.ts';

export class EventController {
  private readonly service: EventService;
  constructor(service: EventService) {
    this.service = service;
  }

  get = async (_req: Request, res: Response)  => {
    const events = await this.service.findAll();

    res.status(200).json({
      data: events,
      error: false,
    });
  };

  getById = async(req: Request<{ id: string }>, res: Response) => {
    if (!req.params.id) {
      return res.status(400).json({
        data: null,
        error: true,
        msg: '{id} param is missing',
      })
    }

    if (!req.params.id.match(UUID_PATTERN)) {
      return res.status(400).json({
        data: null,
        error: true,
        msg: `id: '${req.params.id}' is not a valid uuid string`,
      })
    }

    const event = await this.service.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        data: null,
        error: true,
        msg: `Event with id: '${req.params.id}' was not found`,
      });
    }

    return res.status(200).json({
      data: event,
      error: false,
    })
  }
}
