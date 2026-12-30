# Closures

A closure is a function that remembers the variables from the scope it was created in, even
after that outer scope has finished executing.

```js
function makeCounter() {
  let count = 0
  return () => ++count
}

const counter = makeCounter()
counter() // 1
counter() // 2
```

Closures are commonly used for data privacy (module pattern) and for retaining state between
calls without using global variables.

See also: [Scope](./scope.md), and how TypeScript narrows closed-over variables in
[Type narrowing](../typescript-basics/type-narrowing.md).
