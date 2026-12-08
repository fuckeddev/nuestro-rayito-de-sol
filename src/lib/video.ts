export function enforceMutedVideo(video: HTMLVideoElement | null): void {
  if (!video) return;
  if (!video.muted) {
    video.muted = true;
  }
  if (!video.defaultMuted) {
    video.defaultMuted = true;
  }
  if (video.volume !== 0) {
    video.volume = 0;
  }
}
