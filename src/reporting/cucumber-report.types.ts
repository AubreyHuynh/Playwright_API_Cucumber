/** Minimal shape of Cucumber's `--format json:...` output that this module reads. */

export interface CucumberTag {
  name: string;
}

export interface CucumberStepResult {
  status: string;
  duration?: number;
  error_message?: string;
}

export interface CucumberEmbedding {
  data: string;
  mime_type?: string;
  mimeType?: string;
  media?: { type: string };
}

export interface CucumberStep {
  keyword: string;
  name?: string;
  hidden?: boolean;
  result?: CucumberStepResult;
  embeddings?: CucumberEmbedding[];
}

export interface CucumberElement {
  id: string;
  name: string;
  type: string;
  tags?: CucumberTag[];
  steps: CucumberStep[];
}

export interface CucumberFeature {
  uri: string;
  name: string;
  elements: CucumberElement[];
}
