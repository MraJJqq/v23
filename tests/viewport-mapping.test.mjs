import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolveViewportRight } from "../kline/v14-viewport-state.js";
const base=1700000000;
const state=(anchorTime,anchorOffset=0)=>({version:2,barW:9,anchorTime,anchorOffset,anchorAtLatest:false});
test("V23 maps an anchor to the candle interval that contains it",()=>{const hourly=[{t:base},{t:base+3600}];assert.equal(resolveViewportRight(hourly,state(base+45*60),320,base+7200),0)});
test("V23 maps exact interval boundaries to the new candle",()=>{const hourly=[{t:base},{t:base+3600}];assert.equal(resolveViewportRight(hourly,state(base+3600),320,base+7200),1)});
test("V23 preserves offset inside the latest unfinished candle interval",()=>{const latest=[{t:base+3600}];assert.equal(resolveViewportRight(latest,state(base+3600+45*60,.25),320,base+7200),.25)});
test("V23 clears offset only after the actual final interval boundary",()=>{const latest=[{t:base+3600}];assert.equal(resolveViewportRight(latest,state(base+7200,.25),320,base+7200),0)});
test("V23 handles UTC+8 daily candle boundaries",()=>{const start=Math.floor((1798732800+8*3600)/86400)*86400-8*3600,end=start+86400,daily=[{t:start}];assert.equal(resolveViewportRight(daily,state(end-60,.5),320,end),.5);assert.equal(resolveViewportRight(daily,state(end,.5),320,end),0)});
test("V23 preserves the original anchor through a round-trip timeframe switch",()=>{const anchor=base+45*60,original=state(anchor,.25),hourly=[{t:base},{t:base+3600}],m15=Array.from({length:5},(_,i)=>({t:base+i*900}));assert.equal(resolveViewportRight(hourly,original,320,base+7200),.25);assert.equal(resolveViewportRight(m15,original,320,base+4500),3.25);assert.equal(original.anchorTime,anchor);assert.equal(original.anchorOffset,.25)});
test("V23 does not replace the preserved anchor while new candles are installed",async()=>{const source=await readFile(new URL("../kline/v14-kline-view.js",import.meta.url),"utf8"),start=source.indexOf("function setCandles("),end=source.indexOf("function setVegasEmaCandles",start);assert.ok(start>=0&&end>start);const setter=source.slice(start,end);assert.ok(setter.includes("captureCurrentViewport=false"));assert.ok(setter.includes("if(preserveViewport&&captureCurrentViewport&&C.length)"));assert.ok(setter.includes("else{setRight(C.length-1+RIGHT_GAP_BARS);saveViewport();"));assert.equal(setter.includes("lastCandleEnd=null"),true)});
test("V23 removes the obsolete nearest-candle helper",async()=>{const source=await readFile(new URL("../kline/v14-viewport-state.js",import.meta.url),"utf8");assert.equal(source.includes("nearestCandleIndex"),false)});

test("controller captures the live viewport only for same-series updates",async()=>{const source=await readFile(new URL("../kline/gate-kline-controller.js",import.meta.url),"utf8");assert.ok(source.includes("captureCurrentViewport:previousActiveKey===key"));assert.ok(source.includes("captureCurrentViewport:true"));});
