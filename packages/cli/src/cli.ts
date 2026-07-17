#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { CharacterSchema } from './ir/schema.js';
import { createSampleAssets, createSampleCharacter } from './sample.js';

const [, , command, ...args] = process.argv;

async function main(): Promise<void> {
  if (!command || command === '--help' || command === '-h') {
    printHelp();
    return;
  }

  switch (command) {
    case 'sample': {
      const outDirOption = getOption(args, '--out-dir');
      const outputOption = getOption(args, '--output');
      const outDir = resolve(process.cwd(), outDirOption ?? (outputOption ? dirname(outputOption) : 'ai2d-mini'));
      const irFilename = outputOption ? outputOption.split(/[\\/]/).at(-1) ?? 'character.ir.json' : 'character.ir.json';
      const irPath = join(outDir, irFilename);
      const sample = CharacterSchema.parse(createSampleCharacter());

      await mkdir(outDir, { recursive: true });
      await writeFile(irPath, `${JSON.stringify(sample, null, 2)}\n`, 'utf8');

      for (const asset of createSampleAssets()) {
        await writeFile(join(outDir, asset.filename), asset.content, 'utf8');
      }

      console.log(`AI2D sample package written to ${outDir}`);
      console.log(`- ${irFilename}`);
      for (const asset of createSampleAssets()) {
        console.log(`- ${asset.filename}`);
      }
      return;
    }

    case 'validate': {
      const input = args[0];
      if (!input) throw new Error('Missing input IR path. Usage: ai2d validate ./character.ir.json');
      const target = resolve(process.cwd(), input);
      const raw = await readFile(target, 'utf8');
      CharacterSchema.parse(JSON.parse(raw));
      console.log(`AI2D IR is valid: ${target}`);
      return;
    }

    default:
      throw new Error(`Unknown command: ${command}`);
  }
}

function getOption(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  if (index === -1) return undefined;
  return args[index + 1];
}

function printHelp(): void {
  console.log(`AI2D CLI

Usage:
  ai2d sample --out-dir ./ai2d-mini
  ai2d sample --output ./ai2d-mini/character.ir.json
  ai2d validate ./ai2d-mini/character.ir.json

Commands:
  sample      Generate a complete AI2D sample package (IR + SVG layers)
  validate    Validate an AI2D IR JSON file
`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
