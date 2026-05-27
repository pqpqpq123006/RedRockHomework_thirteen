// 依赖收集+触发
class Dependence {
    //构造函数
    constructor() {
        // 去重
        // 订阅者合集：就是能给这个东西造成影响的函数
        this.subscribers = new Set()
    }

    //依赖收集
    depend() {
        // 响应式数据 → 绑定副作用函数（有活跃副作用函数就将它放到该数据的订阅合集）
        // 就是说有函数可以使它改变，就把它加到订阅者集合
        if (activeEffect) {
            this.subscribers.add(activeEffect)
        }
    }

    // 依赖触发
    notify() {
        // 遍历副作用函数列表，执行函数，使依赖更新
        this.subscribers.forEach((effect) => effect())
    }
}



let activeEffect = null
// 当前副作用函数执行->打上活跃标记->收集->清除标记
function watchEffect(effect) {
    activeEffect = effect
    effect()
    activeEffect = null
}




// 存储目标对象与依赖的映射关系
// 核心特性：
// 键只能是对象，不能是基本类型
// 弱引用：键对象无其他引用时，会被垃圾回收，防止内存泄漏
const targetMap = new WeakMap()




// 获取该属性的依赖
function getDep(target, key) {
    // 收集依赖
    let depsMap = targetMap.get(target)
    // 防止target不是对象，就用Map类型存储数据
    if (!depsMap) {
        depsMap = new Map()
        targetMap.set(target, depsMap)
    }
    // 若该属性没有绑定依赖，就先给它绑定
    let dep = depsMap.get(key)
    if (!dep) {
        dep = new Dependence()
        depsMap.set(key, dep)
    }
    return dep;
}




// 手写reactive
// 接收目标对象，返回代理对象
// 实现数据响应式、属性校验、日志记录、权限控制等
function MyReactive(target) {

    // 创建目标对象的代理，拦截对象操作
    // 通过new Proxy()创建代理，监听 / 控制target目标对象的行为
    return new Proxy(target, {
        // 拦截读取对象属性操作
        get(target, key) {
            const dep = getDep(target, key)
            dep.depend()
            // 安全返回属性值，保证原生读取行为
            // 直接操作 target 会丢失 Proxy 代理的 this，导致一些边界情况出错（比如继承、getter/setter）。
            return Reflect.get(target, key)
        },
        // 拦截修改 / 新增对象属性操作
        set(target, key, value) {
            const dep = getDep(target, key)
            const res = Reflect.set(target, key, value)
            dep.notify()
            return res
        },
        // 拦截删除对象属性操作
        deleteProperty(target, key) {
            const dep = getDep(target, key)
            const res = Reflect.deleteProperty(target, key)
            dep.notify()
            return res
        }
    })
}



// 手写ref
function MyRef(initvalue) {
    // ref内部用对象包裹，便于使用Proxy
    const wrapper = {
        _value: initvalue,
        get value() {
            return this._value
        },
        set value(newValue) {
            this._value = newValue
        }
    }
    return MyReactive(wrapper)
}
