'use client'
import {useEffect,useState} from 'react'
export default function LocalTestLogin(){const [error,setError]=useState('');useEffect(()=>{let cancelled=false;fetch('/api/local-test-login',{method:'POST'}).then(async res=>{if(!res.ok)throw new Error((await res.json()).error);if(!cancelled)window.location.replace('/admin')}).catch(e=>{if(!cancelled)setError(e.message)});return()=>{cancelled=true}},[]);return <main style={{padding:60,fontFamily:'sans-serif'}}><h1>本地测试工作台</h1><p>{error||'正在以测试管理员身份登录…'}</p><a href="/admin/login?manual=1">使用其他账号登录</a></main>}
