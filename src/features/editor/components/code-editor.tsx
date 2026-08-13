import { EditorView } from 'codemirror';
import { useEffect, useMemo, useRef } from 'react';
import { oneDark } from '@codemirror/theme-one-dark';
import { customTheme } from '../extentions/theme';
import { getLanguageExtension } from '../extentions/language-extention';
import { indentWithTab } from '@codemirror/commands';
import { keymap } from '@codemirror/view';
import { minimap } from '../extentions/minimap';
import { indentationMarkers } from '@replit/codemirror-indentation-markers';
import { customSetup } from '../extentions/custom-setup';

interface Props {
  fileName: string;
  initialValue?: string;
  onChange: (value: string) => void;
}

const CodeEditor = ({ fileName, initialValue = '', onChange }: Props) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  const languageExtention = useMemo(() => {
    return getLanguageExtension(fileName);
  }, [fileName]);

  useEffect(() => {
    if (!editorRef.current) return;

    const view = new EditorView({
      doc: initialValue,
      parent: editorRef.current,
      extensions: [
        customSetup,
        oneDark,
        customTheme,
        languageExtention,
        keymap.of([indentWithTab]),
        minimap(),
        indentationMarkers(),
        EditorView.updateListener.of(update => {
          if (update.docChanged) {
            onChange(update.state.doc.toString());
          }
        }),
      ],
    });

    viewRef.current = view;

    return () => {
      view.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initialValue is only used for initial document
  }, [languageExtention]);
  return <div className="size-full pl-4 bg-background" ref={editorRef} />;
};

export default CodeEditor;
