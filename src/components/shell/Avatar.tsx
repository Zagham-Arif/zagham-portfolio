import { personalInfo } from 'lib/data';
import Image from 'next/image';

// Falls back to a "ZA" monogram while avatarUrl is empty.
export function Avatar({ priority = false }: { priority?: boolean }) {
  return (
    <span className="avatar">
      {personalInfo.avatarUrl ? (
        <Image
          src={personalInfo.avatarUrl}
          alt={personalInfo.name}
          width={58}
          height={58}
          priority={priority}
        />
      ) : (
        <span aria-hidden="true">ZA</span>
      )}
      <span className="avatar__dot" />
    </span>
  );
}
