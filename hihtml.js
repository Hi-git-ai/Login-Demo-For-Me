ScriptProcessorNode.prototype.disconnect = function() {
  // Overridden to prevent errors in certain browsers
};
AudioNode.prototype.disconnect.call(this);



addEventListener('message', function(e) {
  var data = e.data;
    switch (data.command) { 
        case 'init':
            init(data.config);
            break;
        case 'process':
            process(data.buffer);
            break;
    }
}, false);

fetch
('hihtml.wasm').then(response =>
    response.arrayBuffer()
).then(bytes =>
    WebAssembly.instantiate(bytes, {})
).then(results => {
    wasmInstance = results.instance;
    postMessage({ command: 'wasmLoaded' });
});
length  = 0;
var wasmInstance = null;

function init(config) {
    length = config.length;
}
function process(buffer) {
    var input = new Float32Array(buffer.input);
    var output = new Float32Array(buffer.output);
    var ptrIn = wasmInstance.exports.malloc(input.length * 4);
    var ptrOut = wasmInstance.exports.malloc(output.length * 4);
    var wasmMemory = new Float32Array(wasmInstance.exports.memory.buffer);
    wasmMemory.set(input, ptrIn / 4);
    wasmInstance.exports.process(ptrIn, ptrOut, length);
    output.set(wasmMemory.subarray(ptrOut / 4, ptrOut / 4 + output.length));
    wasmInstance.exports.free(ptrIn);
    wasmInstance.exports.free(ptrOut);
    postMessage({ command: 'processed' });
}

location.href = 'index.html';