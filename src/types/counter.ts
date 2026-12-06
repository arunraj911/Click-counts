export type ButtonColor =
  | 'orange'
  | 'emerald'
  | 'crimson'
  | 'cobalt'
  | 'amber'
  | 'violet'
  | 'teal'
  | 'slate';

export type ButtonSize = 'compact' | 'standard' | 'large' | 'jumbo';

export type ButtonShape = 'rounded' | 'square' | 'circle' | 'wide';

export type TriggerType = 'key' | 'mouse' | 'wheel';

export interface TriggerBinding {
  type: TriggerType;
  code: string;
  label: string;
}

export interface CustomButtonConfig {
  id: string;
  label: string;
  description: string;
  step: number;
  color: ButtonColor;
  size: ButtonSize;
  shape: ButtonShape;
  trigger: TriggerBinding | null;
  decrementTrigger: TriggerBinding | null;
}

export interface CounterSession {
  id: string;
  name: string;
  count: number;
  target: number | null;
  volumeEnabled: boolean;
  volumeStep: number;
  buttons: CustomButtonConfig[];
  soundEnabled: boolean;
  hapticEnabled: boolean;
  mediaBridgeEnabled: boolean;
  updatedAt: number;
}

export interface CountEvent {
  id: string;
  counterId: string;
  delta: number;
  newValue: number;
  source: string;
  timestamp: number;
}
