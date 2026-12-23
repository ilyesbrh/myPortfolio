;(()=>{
 const desk=document.querySelector('.desk')
 const steps=Array.from(desk.querySelectorAll('button'))
 steps.forEach((button,index)=>{
  button.onclick=()=>{
   desk.dataset.stage=index
   steps.forEach((item,i)=>{
    item.setAttribute('aria-pressed',String(i===index))
    document.getElementById(item.getAttribute('aria-controls')).hidden=i!==index
   })
  }
 })
})()
