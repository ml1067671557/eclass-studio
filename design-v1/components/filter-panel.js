import {createApp,h,ref} from 'vue';
import {ElSegmented} from 'element-plus/es/components/segmented/index.mjs';
import {ElInput} from 'element-plus/es/components/input/index.mjs';
import 'element-plus/theme-chalk/base.css';
import 'element-plus/theme-chalk/el-segmented.css';
import 'element-plus/theme-chalk/el-input.css';
import 'element-plus/theme-chalk/el-icon.css';
let toolbar;
export function detach(){ toolbar?.unmount(); toolbar=null; }
export function attach(element, options, selected, query, onSelect, onSearch){
  toolbar=createApp({setup(){
    const tab=ref(selected), text=ref(query);
    return ()=>h('div',{class:'wrong-tools'},[
      h(ElSegmented,{options,modelValue:tab.value,'aria-label':'错题状态','onUpdate:modelValue':value=>{tab.value=value;onSelect(value)}}),
      h(ElInput,{modelValue:text.value,clearable:true,placeholder:'搜索题干或考点','aria-label':'搜索错题','onUpdate:modelValue':value=>{text.value=value;onSearch(value)}})
    ]);
  }});toolbar.mount(element);
}
