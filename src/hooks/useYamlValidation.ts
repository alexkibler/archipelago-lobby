import * as yaml from 'js-yaml'

export interface YamlParseResult {
  gameName: string
  slotName: string
}

/**
 * Parses an Archipelago YAML file.
 * The top-level key is the game name. Inside it, `name` or `description` is the slot name.
 */
export async function parseYaml(file: File): Promise<YamlParseResult> {
  const text = await file.text()
  const parsed = yaml.load(text)

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Invalid YAML: expected a mapping at the top level')
  }

  const keys = Object.keys(parsed as Record<string, unknown>)
  if (keys.length === 0) {
    throw new Error('Invalid YAML: no top-level game key found')
  }

  const gameName = keys[0]!
  const gameData = (parsed as Record<string, unknown>)[gameName]

  if (typeof gameData !== 'object' || gameData === null) {
    throw new Error(`Invalid YAML: expected a mapping under game key "${gameName}"`)
  }

  const data = gameData as Record<string, unknown>
  const slotName = (data['name'] ?? data['description'] ?? '') as string

  if (!slotName) {
    throw new Error(
      `Invalid YAML: no "name" or "description" field found under "${gameName}"`,
    )
  }

  return { gameName, slotName }
}

export interface ValidationResult {
  valid: boolean
  gameName?: string
  slotName?: string
  error?: string
}

export async function validateYaml(file: File): Promise<ValidationResult> {
  try {
    const result = await parseYaml(file)
    return { valid: true, ...result }
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Unknown YAML parse error',
    }
  }
}
