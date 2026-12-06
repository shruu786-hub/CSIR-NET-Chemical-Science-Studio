import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';

type InlineNode = {
  tag?: 'sub' | 'sup';
  text?: string;
  children?: InlineNode[];
};

function decodeHtmlEntities(value: string): string {
  return value.replace(
    /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,
    (entity, code: string) => {
      const normalized = code.toLowerCase();
      if (normalized === 'amp') return '&';
      if (normalized === 'lt') return '<';
      if (normalized === 'gt') return '>';
      if (normalized === 'quot') return '"';
      if (normalized === 'apos') return "'";
      if (normalized === 'nbsp') return '\u00a0';

      const value = normalized.startsWith('#x')
        ? Number.parseInt(normalized.slice(2), 16)
        : Number.parseInt(normalized.slice(1), 10);
      if (
        !Number.isInteger(value) ||
        value < 0 ||
        value > 0x10ffff ||
        (value >= 0xd800 && value <= 0xdfff)
      ) {
        return entity;
      }
      return String.fromCodePoint(value);
    }
  );
}

function parseInlineHtml(value: string): InlineNode[] {
  const root: InlineNode = { children: [] };
  const stack = [root];
  const tokens = value.split(/(<\/?(?:sub|sup)\s*>)/gi);

  tokens.forEach((token) => {
    const tagMatch = token.match(/^<(\/)?(sub|sup)\s*>$/i);
    if (!tagMatch) {
      if (token) stack[stack.length - 1].children!.push({ text: decodeHtmlEntities(token) });
      return;
    }

    const tag = tagMatch[2].toLowerCase() as 'sub' | 'sup';
    if (tagMatch[1]) {
      if (stack.length > 1 && stack[stack.length - 1].tag === tag) stack.pop();
      return;
    }

    const node: InlineNode = { tag, children: [] };
    stack[stack.length - 1].children!.push(node);
    stack.push(node);
  });

  return root.children ?? [];
}

function renderNodes(nodes: InlineNode[], baseFontSize: number): React.ReactNode[] {
  return nodes.map((node, index) => {
    if (node.text !== undefined) return node.text;
    if (!node.tag) return null;

    return (
      <Text
        key={`${node.tag}-${index}`}
        style={{
          fontSize: baseFontSize * 0.72,
          verticalAlign: node.tag === 'sup' ? 'top' : 'bottom',
        }}
      >
        {renderNodes(node.children ?? [], baseFontSize * 0.72)}
      </Text>
    );
  });
}

interface FormattedTextProps {
  text: string;
  html?: string;
  style?: StyleProp<TextStyle>;
  baseFontSize?: number;
  selectable?: boolean;
}

export function FormattedText({
  text,
  html,
  style,
  baseFontSize = 16,
  selectable = false,
}: FormattedTextProps) {
  const source = html || text;

  return (
    <Text style={style} selectable={selectable}>
      {renderNodes(parseInlineHtml(source), baseFontSize)}
    </Text>
  );
}

