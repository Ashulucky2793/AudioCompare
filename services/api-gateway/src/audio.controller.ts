import { BadGatewayException, Controller, Post, UploadedFiles, UseInterceptors, HttpException, HttpStatus } from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiTags, ApiBody } from '@nestjs/swagger';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import axios from 'axios';
import FormData from 'form-data';

@ApiTags('Audio comparison')
@Controller('api/v1/comparisons')
export class AudioController {
  @Post('audio')
  @ApiOperation({ summary: 'Compare two audio files' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['reference', 'candidate'], properties: {
    reference: { type: 'string', format: 'binary' }, candidate: { type: 'string', format: 'binary' }
  }}})
  @UseInterceptors(FileFieldsInterceptor([{ name: 'reference', maxCount: 1 }, { name: 'candidate', maxCount: 1 }], { limits: { fileSize: Number(process.env.MAX_FILE_SIZE_MB || 50) * 1024 * 1024 } }))
  async compare(@UploadedFiles() files: { reference?: Express.Multer.File[]; candidate?: Express.Multer.File[] }) {
    const ref = files?.reference?.[0];
    const cand = files?.candidate?.[0];
    if (!ref || !cand) throw new HttpException('Upload both reference and candidate audio files', HttpStatus.BAD_REQUEST);
    const form = new FormData();
    form.append('reference', ref.buffer, { filename: ref.originalname, contentType: ref.mimetype });
    form.append('candidate', cand.buffer, { filename: cand.originalname, contentType: cand.mimetype });
    try {
      const response = await axios.post(`${process.env.AUDIO_ENGINE_URL || 'http://localhost:8000'}/compare`, form, {
        headers: form.getHeaders(), timeout: 120000, maxBodyLength: Infinity, maxContentLength: Infinity
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new BadGatewayException(error.response?.data?.detail || 'Audio engine is unavailable');
      }
      throw new BadGatewayException('Audio engine is unavailable');
    }
  }
}
