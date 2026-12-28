import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {LABEL, labelFrames} from './labels.mjs';
import {UserError} from './paths.mjs';

const INSTALL = 'Install ffmpeg first: "brew install ffmpeg" on macOS, "winget install Gyan.FFmpeg" on Windows, or your package manager on Linux.';

/** Runs a program without a shell and collects its output. */
export const run = (bin, args, {binary = false} = {}) =>
  new Promise((resolve, reject) => {
    const child = spawn(bin, args, {stdio: ['ignore', 'pipe', 'pipe']});
    const out = [];
    let err = '';
    child.stdout.on('data', (d) => out.push(d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => reject(e.code === 'ENOENT' ? new UserError(`${bin} isn't installed. ${INSTALL}`) : e));
    child.on('close', (code) => {
      const buf = Buffer.concat(out);
      if (code !== 0) {
        const failure = new Error(`${bin} failed (${code}): ${err.trim().split('\n').slice(-4).join('\n')}`);
        failure.stdout = buf.toString('utf8');
        return reject(failure);
      }
      resolve({stdout: binary ? buf : buf.toString('utf8'), stderr: err});
    });
  });

export const ffmpeg = (args, opts) => run('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...args], opts);

/** Size, length and frame rate of a video file. */
export const probe = async (file) => {
  let info;
  try {
    const {stdout} = await run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]);
    info = JSON.parse(stdout);
  } catch (err) {
    if (err instanceof UserError) throw err;
    throw new UserError(`Couldn't read "${file}" as a video.`);
  }
  const v = info.streams?.find((s) => s.codec_type === 'video' && !s.disposition?.attached_pic);
  if (!v) throw new UserError(`"${file}" has no video in it.`);
  const [n, d] = (v.avg_frame_rate && v.avg_frame_rate !== '0/0' ? v.avg_frame_rate : v.r_frame_rate).split('/').map(Number);
  const turned = Math.abs(Number(v.side_data_list?.find((s) => s.rotation !== undefined)?.rotation ?? 0)) % 180 === 90;
  const duration = Number(info.format?.duration ?? v.duration);
  if (!(duration > 0)) throw new UserError(`"${file}" isn't a video with a length. For a still image, just show it to Claude.`);
  return {
    width: turned ? v.height : v.width,
    height: turned ? v.width : v.height,
    fps: Math.round((n / (d || 1)) * 1000) / 1000,
    duration: Math.round(duration * 1000) / 1000,
    codec: v.codec_name,
    hasAudio: info.streams.some((s) => s.codec_type === 'audio'),
  };
};

/**
 * Joins pictures into one contact sheet with the time in each corner, reading
 * left to right, top to bottom. `input` is any ffmpeg input that gives one
 * frame per entry in `times` after `filter`.
 */
export const sheet = async ({input, filter = 'null', times, columns, cellWidth, out}) => {
  const rows = Math.ceil(times.length / columns);
  const labels = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'selfcut-')), 'labels.rgb');
  fs.writeFileSync(labels, labelFrames(times));
  try {
    await ffmpeg([
      '-v', 'error', ...input,
      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-video_size', `${LABEL.width}x${LABEL.height}`, '-framerate', '25', '-i', labels,
      '-filter_complex',
      `[0:v]${filter},trim=end_frame=${times.length},setpts=N/25/TB,scale=${cellWidth}:-2:flags=lanczos,format=rgb24[pic];` +
        `[1:v]setpts=N/25/TB[time];[pic][time]overlay=0:0:format=rgb,` +
        `tile=${columns}x${rows}:nb_frames=${times.length}:padding=6:margin=6:color=0x808080[sheet]`,
      '-map', '[sheet]', '-frames:v', '1', '-q:v', '3', out,
    ]);
  } finally {
    fs.rmSync(path.dirname(labels), {recursive: true, force: true});
  }
  return {columns, rows};
};
