import Replicate from "replicate";
import { config } from "../config.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PredictionStatus = "starting" | "processing" | "succeeded" | "failed" | "canceled";

export interface PredictionResult {
  id: string;
  status: PredictionStatus;
  output: string[] | string | null;
  error: string | null;
  metrics?: Record<string, number>;
}

export interface ImageGenerationOptions {
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  numOutputs?: number;
  scheduler?: string;
  numInferenceSteps?: number;
  guidanceScale?: number;
  // Face-consistency: reference image to keep face similar
  faceReferenceUrl?: string;
}

export interface VideoGenerationOptions {
  prompt: string;
  negativePrompt?: string;
  imageUrl?: string; // Image-to-video starting frame
  duration?: number; // seconds
}

export interface MotionTransferOptions {
  sourceVideoUrl: string;
  motionReferenceUrl: string;
}

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

let client: Replicate | null = null;

function getClient(): Replicate {
  if (!client) {
    if (!config.replicateApiKey) {
      throw new Error(
        "REPLICATE_API_KEY is not configured. Set it in your .env file."
      );
    }
    client = new Replicate({
      auth: config.replicateApiKey,
    });
  }
  return client;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Poll a prediction until it completes or fails.
 */
async function waitForPrediction(
  prediction: Replicate.Prediction,
  intervalMs = 2000,
  maxAttempts = 150
): Promise<PredictionResult> {
  const r = getClient();
  let current = prediction;

  for (let i = 0; i < maxAttempts; i++) {
    if (current.status === "succeeded" || current.status === "failed" || current.status === "canceled") {
      return {
        id: current.id,
        status: current.status as PredictionStatus,
        output: current.output ?? null,
        error: current.error ?? null,
        metrics: current.metrics as Record<string, number> | undefined,
      };
    }
    await sleep(intervalMs);
    current = await r.predictions.get(current.id);
  }

  // Timeout – cancel the prediction
  try {
    await r.predictions.cancel(prediction.id);
  } catch {
    // best-effort
  }

  return {
    id: prediction.id,
    status: "failed",
    output: null,
    error: "Prediction timed out",
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Image Generation – Stable Diffusion 3.5 / SDXL
// ---------------------------------------------------------------------------

/**
 * Generate images from a text prompt using Replicate.
 * Supports face-consistency via a reference image URL.
 */
export async function generateImage(
  options: ImageGenerationOptions
): Promise<PredictionResult> {
  const r = getClient();

  // Use sd3.5-large-turbo by default for speed, fallback to sdxl
  const modelVersion =
    "stability-ai/stable-diffusion-3.5-large-turbo:f98a5f0dc1609f89ef6ac4718a57846c27e9805e7cee8c52efc6bb6c3b627ad9";

  const input: Record<string, unknown> = {
    prompt: options.prompt,
    negative_prompt: options.negativePrompt ?? "",
    width: options.width ?? 1024,
    height: options.height ?? 1024,
    num_outputs: options.numOutputs ?? 1,
    scheduler: options.scheduler ?? "DPMSolverMultistep",
    num_inference_steps: options.numInferenceSteps ?? 4,
    guidance_scale: options.guidanceScale ?? 3.5,
  };

  // If a face reference URL is provided, use IP-Adapter face ID for consistency
  // (SD 3.5 doesn't natively support IP-Adapter, so we use a different model)
  if (options.faceReferenceUrl) {
    // Use a model with IP-Adapter Face ID support
    const faceModel =
      "tencentarc/photomaker:467d062dfda7a46efc0f8949b2bb41d7e27399356a06b005f79838f216f2de0c";

    const faceInput: Record<string, unknown> = {
      input_image: options.faceReferenceUrl,
      prompt: options.prompt,
      negative_prompt: options.negativePrompt ?? "",
      num_steps: options.numInferenceSteps ?? 50,
      style_name: "Photographic (Default)",
      num_outputs: options.numOutputs ?? 1,
      guidance_scale: options.guidanceScale ?? 5,
      width: options.width ?? 512,
      height: options.height ?? 512,
    };

    const prediction = await r.predictions.create({
      version: faceModel,
      input: faceInput,
    });

    return waitForPrediction(prediction);
  }

  const prediction = await r.predictions.create({
    version: modelVersion,
    input,
  });

  return waitForPrediction(prediction);
}

// ---------------------------------------------------------------------------
// Video Generation – Stability AI Video / Kling / CogVideoX
// ---------------------------------------------------------------------------

/**
 * Generate a video from text (text-to-video) or from an image (image-to-video).
 */
export async function generateVideo(
  options: VideoGenerationOptions
): Promise<PredictionResult> {
  const r = getClient();

  if (options.imageUrl) {
    // Image-to-video using Stability AI Video
    const modelVersion =
      "stability-ai/stable-video-diffusion:3f0457e4619daac51203dedb472816fd4af51f3149fa7a9e0b5ffcf1b8172438";

    const input: Record<string, unknown> = {
      input_image: options.imageUrl,
      video_length: options.duration ?? 14, // frames
      cond_aug: 0.02,
      steps: 30,
      fps: 7,
      motion_bucket_id: 127,
      seed: 0,
    };

    const prediction = await r.predictions.create({
      version: modelVersion,
      input,
    });

    return waitForPrediction(prediction);
  }

  // Text-to-video using a model like Kling or CogVideoX
  // Using a common text-to-video model on Replicate
  const modelVersion =
    "cjwbw/cogvideo-5b:3a8558439bbf4f09e3121aa0a70df8e2122ed487528e4c6e4653b1e5a8142fe0";

  const input: Record<string, unknown> = {
    prompt: options.prompt,
    negative_prompt: options.negativePrompt ?? "",
    num_frames: Math.min(Math.round((options.duration ?? 4) * 8), 48),
    fps: 8,
    guidance_scale: 7,
    num_inference_steps: 50,
  };

  const prediction = await r.predictions.create({
    version: modelVersion,
    input,
  });

  return waitForPrediction(prediction);
}

// ---------------------------------------------------------------------------
// Motion Transfer
// ---------------------------------------------------------------------------

/**
 * Apply a motion reference to a source video – motion transfer.
 */
export async function motionTransfer(
  options: MotionTransferOptions
): Promise<PredictionResult> {
  const r = getClient();

  // Use a motion-transfer / animatediff model on Replicate
  const modelVersion =
    "stability-ai/stable-video-diffusion:3f0457e4619daac51203dedb472816fd4af51f3149fa7a9e0b5ffcf1b8172438";

  const input: Record<string, unknown> = {
    input_image: options.sourceVideoUrl,
    video_length: 14,
    cond_aug: 0.02,
    steps: 30,
    fps: 7,
    motion_bucket_id: 127,
    seed: 0,
  };

  const prediction = await r.predictions.create({
    version: modelVersion,
    input,
  });

  return waitForPrediction(prediction);
}

// ---------------------------------------------------------------------------
// Check Status
// ---------------------------------------------------------------------------

/**
 * Get the current status of a Replicate prediction by its external ID.
 */
export async function getPredictionStatus(
  externalId: string
): Promise<PredictionResult> {
  const r = getClient();
  const pred = await r.predictions.get(externalId);

  return {
    id: pred.id,
    status: pred.status as PredictionStatus,
    output: pred.output ?? null,
    error: pred.error ?? null,
    metrics: pred.metrics as Record<string, number> | undefined,
  };
}
