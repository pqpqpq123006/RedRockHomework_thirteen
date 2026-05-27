// 手写useState函数

// 全局状态储存
let state = []
let idx = 0

function MyUseState(initVal) {
    // 保存当前状态
    const curidx = idx
    state[curidx] = state[curidx] || initVal

    // 修改值函数
    function setState(newVal) {
        state[curidx] = newVal
        render()
    }

    // 索引自增，支持多个useState
    idx++
    return [state[curidx], setState]
}

function render() {
    idx = 0
    console.log('渲染')
}