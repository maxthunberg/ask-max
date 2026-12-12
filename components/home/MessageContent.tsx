import React from 'react';
import { ChatImage, ChatLink } from '@/design-system/chat/chat-message';
import { safeUrl } from '@/design-system/lib/safe-url';

// An answer from Digital Max: markdown-style links, images and **bold** are
// turned into components, everything else stays plain text
export function MessageContent({ text }: { text: string }) {
  return <>{parseMessage(text)}</>;
}

// Keep compatibility with older API responses that still include the
// suggestion heading inside the message body. The card section owns that
// heading now, so it must not be rendered twice.
export function stripSuggestionHeading(content: string) {
  const suggestionHeading = /Want to dig deeper\? Here's where to look:/i;
  const headingIndex = content.search(suggestionHeading);
  return headingIndex >= 0 ? content.slice(0, headingIndex).trim() : content;
}

// Markdown-style links, images and **bold**
function parseMessage(content: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  // Create a combined pattern to find markdown images, markdown links, plain URLs and **bold**
  // Order matters: images MUST come before links (since images start with !)
  const combinedPattern = /(!\[([^\]]*)\]\(([^)]+)\))|(\[([^\]]+)\]\(([^)]+)\))|(https?:\/\/[^\s]+|mailto:[^\s]+)|(\*\*([^*\n]+?)\*\*)/g;
  let match;

  while ((match = combinedPattern.exec(content)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      parts.push(content.substring(lastIndex, match.index));
    }

    // Check which type of match it is
    if (match[1]) {
      // Markdown image ![alt](url)
      const altText = match[2] || 'Image';
      const imageUrl = safeUrl(match[3], { http: true, mail: false });
      if (!imageUrl) {
        parts.push(altText);
      } else parts.push(
        <ChatImage key={match.index} src={imageUrl} alt={altText} />
      );
    } else if (match[4]) {
      // Markdown link [text](url)
      const linkText = match[5];
      const linkUrl = safeUrl(match[6], { http: true });
      if (!linkUrl) {
        parts.push(linkText);
      } else parts.push(
        <ChatLink
          key={match.index}
          href={linkUrl}
          target={linkUrl.startsWith('http') ? '_blank' : undefined}
          rel={linkUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
          {linkText}
        </ChatLink>
      );
    } else if (match[7]) {
      // Plain URL
      const url = match[7];
      parts.push(
        <ChatLink
          key={match.index}
          href={url}
          target={url.startsWith('http') ? '_blank' : undefined}
          rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
          {url}
        </ChatLink>
      );
    } else if (match[8]) {
      // Bold **text**, which can itself contain links
      parts.push(
        <strong key={match.index}>
          {parseMessage(match[9])}
        </strong>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < content.length) {
    parts.push(content.substring(lastIndex));
  }

  return parts.length > 0 ? parts : content;
}
