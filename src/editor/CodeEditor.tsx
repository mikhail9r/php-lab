import { useLayoutEffect, useRef } from 'react';
import { EditorState, Compartment, countColumn } from '@codemirror/state';
import { EditorView, keymap, type ViewUpdate } from '@codemirror/view';
import { php } from '@codemirror/lang-php';
import { indentWithTab } from '@codemirror/commands';
import { basicSetup } from 'codemirror';
import type { EditorProps } from './types.ts';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'

const colors = HighlightStyle.define([
  {tag:[t.variableName,t.propertyName,t.attributeName],color:'var(--syntax-variable)'},
  {tag:[t.function(t.variableName),t.function(t.propertyName),t.className],color:'var(--syntax-function)'},
  {tag:[t.keyword,t.modifier,t.self,t.processingInstruction,t.tagName,t.meta],color:'var(--accent-strong)'},
  {tag:[t.string,t.special(t.string),t.regexp],color:'var(--syntax-string)'},
  {tag:[t.number,t.bool,t.null,t.atom,t.typeName],color:'var(--syntax-literal)'},
  {tag:[t.operator,t.punctuation,t.bracket],color:'var(--text)'},
  {tag:t.comment,color:'var(--syntax-comment)'},
  {tag:t.invalid,color:'var(--danger)'}
])
function themeExtension(theme:'dark'|'light'){
 return EditorView.theme({
  '&':{height:'100%',fontSize:'var(--code-size)',backgroundColor:'var(--editor)',color:'var(--fg)'},
  '.cm-scroller':{fontFamily:'"JetBrains Mono Variable",monospace',lineHeight:'1.74',overflow:'auto'},
  '.cm-content':{padding:'18px 0',caretColor:'var(--accent)'},
  '.cm-line':{padding:'0 16px'},
  '.cm-gutters':{backgroundColor:'var(--editor)',color:'var(--dim)',borderRight:'1px solid var(--soft-line)',paddingLeft:'6px'},
  '.cm-lineNumbers .cm-gutterElement':{paddingLeft:'10px',paddingRight:'8px',minWidth:'2.25em'},
  '.cm-activeLine, .cm-activeLineGutter':{backgroundColor:'transparent'},
  '&.cm-focused .cm-activeLine, &.cm-focused .cm-activeLineGutter':{backgroundColor:'var(--current-line)'},
  '&.cm-focused .cm-activeLineGutter':{color:'var(--accent-strong)'},
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground':{backgroundColor:'var(--selection)'},
  '.cm-cursor':{borderLeftColor:'var(--accent)'},
  '&.cm-focused':{outline:'none'},
  '.cm-tooltip':{backgroundColor:'var(--panel)',borderColor:'var(--line)',color:'var(--fg)'}
 },{dark:theme==='dark'});
}
export default function CodeEditor(props:EditorProps){
 const node=useRef<HTMLDivElement>(null),view=useRef<EditorView|null>(null),latest=useRef(props),comp=useRef(new Compartment());latest.current=props;
 useLayoutEffect(()=>{
   if(!node.current)return;
   const editor=new EditorView({parent:node.current,state:EditorState.create({
    doc:latest.current.value,
    extensions:[basicSetup,php(),syntaxHighlighting(colors),EditorView.lineWrapping,EditorState.tabSize.of(4),keymap.of([indentWithTab]),
     comp.current.of(themeExtension(latest.current.theme)),
     EditorView.contentAttributes.of({'aria-label':latest.current.label||'Редактор PHP','spellcheck':'false'}),
     EditorView.updateListener.of((u:ViewUpdate)=>{
      if(u.docChanged) latest.current.onChange(u.state.doc.toString());
      if(u.selectionSet || u.docChanged) {
       const head=u.state.selection.main.head, line=u.state.doc.lineAt(head);
       latest.current.onCursor?.(line.number,1+countColumn(line.text.slice(0,head-line.from),u.state.tabSize));
      }
     })]
   })});view.current=editor;
   return()=>{editor.destroy();view.current=null;};
 },[]);
 useLayoutEffect(()=>{const v=view.current;if(v&&v.state.doc.toString()!==props.value)v.dispatch({changes:{from:0,to:v.state.doc.length,insert:props.value}});},[props.value]);
 useLayoutEffect(()=>{view.current?.dispatch({effects:comp.current.reconfigure(themeExtension(props.theme))});},[props.theme]);
 useLayoutEffect(()=>{view.current?.requestMeasure()},[props.fontSize]);
 return <div ref={node} className="code-editor" style={{'--code-size':(props.fontSize??15)/16+'rem'} as React.CSSProperties}/>;
}
