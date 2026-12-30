# Scope

Scope determines where a variable is visible in your code.

- **Global scope**: declared outside any function or block; visible everywhere.
- **Function scope**: `var` declarations are visible throughout the function they're declared in.
- **Block scope**: `let` and `const` are visible only within the nearest enclosing `{ }` block.

```js
if (true) {
  let blockScoped = 1
  var functionScoped = 2
}

console.log(functionScoped) // 2
console.log(blockScoped) // ReferenceError
```

Understanding scope is a prerequisite for understanding [Closures](./closures.md).
