"""autograd.py: a scalar value that remembers how it was computed, so gradients
can be found by the chain rule (backpropagation). Used to train Tiny.
Standard library only."""
import math


class Value:
    """One number plus its gradient and the operation that produced it."""

    __slots__ = ("data", "grad", "_parents", "_back")

    def __init__(self, data, parents=(), back=None):
        self.data = float(data)
        self.grad = 0.0
        self._parents = parents
        self._back = back

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other))

        def back():
            self.grad += out.grad
            other.grad += out.grad
        out._back = back
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other))

        def back():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._back = back
        return out

    def __pow__(self, power):
        out = Value(self.data ** power, (self,))

        def back():
            self.grad += power * self.data ** (power - 1) * out.grad
        out._back = back
        return out

    def exp(self):
        out = Value(math.exp(self.data), (self,))

        def back():
            self.grad += out.data * out.grad
        out._back = back
        return out

    def log(self):
        out = Value(math.log(self.data), (self,))

        def back():
            self.grad += out.grad / self.data
        out._back = back
        return out

    def relu(self):
        out = Value(self.data if self.data > 0 else 0.0, (self,))

        def back():
            self.grad += (1.0 if self.data > 0 else 0.0) * out.grad
        out._back = back
        return out

    def __neg__(self):
        return self * -1

    def __sub__(self, other):
        return self + (-other)

    def __rsub__(self, other):
        return (-self) + other

    def __truediv__(self, other):
        return self * (other ** -1 if isinstance(other, Value) else 1.0 / other)

    def __rtruediv__(self, other):
        return Value(other) * self ** -1

    __radd__ = __add__
    __rmul__ = __mul__

    def backward(self):
        """Fill .grad for every value this one depends on."""
        order, seen = [], set()
        stack = [(self, False)]
        while stack:
            node, done = stack.pop()
            if done:
                order.append(node)
                continue
            if id(node) in seen:
                continue
            seen.add(id(node))
            stack.append((node, True))
            for parent in node._parents:
                if id(parent) not in seen:
                    stack.append((parent, False))
        self.grad = 1.0
        for node in reversed(order):
            if node._back:
                node._back()


def num(x):
    """The plain number inside a Value, or the number itself."""
    return x.data if isinstance(x, Value) else float(x)


def exp(x):
    return x.exp() if isinstance(x, Value) else math.exp(x)


def log(x):
    return x.log() if isinstance(x, Value) else math.log(x)


def relu(x):
    return x.relu() if isinstance(x, Value) else max(0.0, x)
