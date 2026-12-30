export type EditorProps={
  value:string
  onChange:(value:string)=>void
  theme:'dark'|'light'
  label?:string
  fontSize?:number
  onCursor?:(line:number,column:number)=>void
}
