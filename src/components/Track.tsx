import { TRACKS, type Track as T } from '@/lib/tracks';

export default function Track({ track }: { track: T }) {
  return (
    <span className="track" data-track={track} title={TRACKS[track]}>
      {TRACKS[track]}
    </span>
  );
}
