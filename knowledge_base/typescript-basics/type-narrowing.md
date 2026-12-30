# Type narrowing

Type narrowing is how TypeScript refines a broad type (like `string | number`) to a more specific
one within a block of code, usually based on a runtime check.

```ts
function format(value: string | number) {
  if (typeof value === 'string') {
    return value.toUpperCase() // value: string
  }
  return value.toFixed(2) // value: number
}
```

Common narrowing techniques: `typeof` checks, `instanceof` checks, truthiness checks, equality
checks, and user-defined type guards (functions returning `value is Type`).

Related: see how closures retain narrowed types from their enclosing [Scope](../javascript-fundamentals/scope.md).
