import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/dto/base.service';

@Injectable()
export class DocumentService extends BaseService {
  constructor() { super('documents'); }
}
