import os
import sys

_SHIM_ROOT = "/tmp/cardquant_shims"
os.makedirs(os.path.join(_SHIM_ROOT, "faker"), exist_ok=True)
os.makedirs(os.path.join(_SHIM_ROOT, "torch", "nn"), exist_ok=True)
os.makedirs(os.path.join(_SHIM_ROOT, "torch", "utils"), exist_ok=True)
os.makedirs(os.path.join(_SHIM_ROOT, "tabformer"), exist_ok=True)
os.makedirs(os.path.join(_SHIM_ROOT, "mlflow"), exist_ok=True)
os.makedirs(os.path.join(_SHIM_ROOT, "pytest"), exist_ok=True)

_FAKER_CODE = r'''
import datetime
import random

__all__ = ["Faker"]


class _IndianMarketData:
    FIRST_NAMES = [
        "Aarav", "Priya", "Rohan", "Ananya", "Vikram", "Neha", "Siddharth", "Kavya",
        "Aditya", "Meera", "Kabir", "Pooja", "Arjun", "Sneha", "Karthik", "Divya",
        "Rahul", "Tanvi", "Nikhil", "Ishita", "Dev", "Riya", "Pranav", "Shreya",
        "Harsh", "Aditi", "Varun", "Nandini", "Karan", "Sakshi", "Manish", "Swati",
        "Suresh", "Lakshmi", "Gaurav", "Pallavi", "Abhishek", "Kritika", "Tarun", "Bhavna",
    ]
    LAST_NAMES = [
        "Sharma", "Nair", "Verma", "Iyer", "Patel", "Kulkarni", "Reddy", "Menon",
        "Deshmukh", "Krishnan", "Malhotra", "Joshi", "Chatterjee", "Gupta", "Subramanian",
        "Agarwal", "Bansal", "Rao", "Mehta", "Sen", "Bhat", "Saxena", "Choudhary", "Kapoor",
    ]
    CITIES = [
        ("Mumbai", "Maharashtra", "400"),
        ("Bengaluru", "Karnataka", "560"),
        ("Delhi NCR", "Delhi", "110"),
        ("Hyderabad", "Telangana", "500"),
        ("Pune", "Maharashtra", "411"),
        ("Chennai", "Tamil Nadu", "600"),
        ("Kolkata", "West Bengal", "700"),
        ("Ahmedabad", "Gujarat", "380"),
        ("Jaipur", "Rajasthan", "302"),
        ("Kochi", "Kerala", "682"),
        ("Surat", "Gujarat", "395"),
        ("Chandigarh", "Chandigarh", "160"),
        ("Indore", "Madhya Pradesh", "452"),
        ("Lucknow", "Uttar Pradesh", "226"),
    ]
    EMPLOYERS = [
        "TCS", "Infosys", "HDFC Bank", "ICICI Bank", "Axis Bank", "SBI Card",
        "Wipro", "Reliance Retail", "Flipkart", "Zomato", "Swiggy", "Razorpay",
        "Larsen & Toubro", "HCLTech", "Zoho Corp", "Nykaa", "Bajaj Finserv",
    ]
    ISSUERS_IN = [
        "HDFC Regalia/Millennia", "ICICI Amazon Pay", "SBI SimplyCLICK",
        "Axis Ace/Flipkart", "Kotak 811 Credit", "IDFC First Select",
    ]
    RAILS_IN = ["RuPay Credit-on-UPI", "Visa Contactless", "Mastercard World", "RuPay Select"]
    MERCHANTS_IN = [
        "Swiggy Instamart", "Zomato Dining", "Flipkart BigBillion", "BigBasket Daily",
        "Blue Tokai Coffee", "DMart Ready", "Croma Electronics", "IndiGo Airlines",
        "IRCTC Rail", "Apollo Pharmacy", "Nykaa Luxe", "Shell Fuel Bengaluru",
    ]
    UPI_HANDLES = ["@okhdfcbank", "@okicici", "@oksbi", "@axl", "@ybl"]


class Faker:
    _global_rng = random.Random(42)

    def __init__(self, locale="en_IN"):
        self.locale = locale
        self._rng = random.Random(Faker._global_rng.randint(0, 2**31 - 1))

    @classmethod
    def seed(cls, seed_value=42):
        cls._global_rng = random.Random(seed_value)

    def seed_instance(self, seed_value=42):
        self._rng = random.Random(seed_value)

    def first_name(self):
        return self._rng.choice(_IndianMarketData.FIRST_NAMES)

    def last_name(self):
        return self._rng.choice(_IndianMarketData.LAST_NAMES)

    def name(self):
        return f"{self.first_name()} {self.last_name()}"

    def city(self):
        return self._rng.choice(_IndianMarketData.CITIES)[0]

    def state(self):
        return self._rng.choice(_IndianMarketData.CITIES)[1]

    def city_state_pin(self):
        city, state, prefix = self._rng.choice(_IndianMarketData.CITIES)
        pin = f"{prefix}{self._rng.randint(101, 999):03d}"
        return city, state, pin

    def postcode(self):
        _, _, pin = self.city_state_pin()
        return pin

    def company(self):
        return self._rng.choice(_IndianMarketData.EMPLOYERS)

    def card_issuer_in(self):
        return self._rng.choice(_IndianMarketData.ISSUERS_IN)

    def payment_rail_in(self):
        return self._rng.choice(_IndianMarketData.RAILS_IN)

    def merchant_in(self):
        return self._rng.choice(_IndianMarketData.MERCHANTS_IN)

    def upi_id(self, person_name=None):
        base = (person_name or self.name()).lower().replace(" ", ".")
        digits = self._rng.randint(10, 99)
        handle = self._rng.choice(_IndianMarketData.UPI_HANDLES)
        return f"{base}{digits}{handle}"

    def pan_masked(self):
        letters = "ABCDEFGHJKLMNPQRSTUVWXYZ"
        return (
            "".join(self._rng.choice(letters) for _ in range(3))
            + "P"
            + self._rng.choice(letters)
            + "XXXX"
            + self._rng.choice(letters)
        )

    def phone_number(self):
        return f"+91-9{self._rng.randint(100000000, 999999999)}"

    def email(self):
        return f"{self.first_name().lower()}.{self.last_name().lower()}{self._rng.randint(10,99)}@mail.in"

    def random_int(self, min=0, max=9999):
        return self._rng.randint(min, max)

    def random_element(self, elements):
        return self._rng.choice(list(elements))

    def numerify(self, text="####"):
        return "".join(str(self._rng.randint(0, 9)) if ch == "#" else ch for ch in text)

    def bothify(self, text="??##"):
        letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        out = []
        for ch in text:
            if ch == "?":
                out.append(self._rng.choice(letters))
            elif ch == "#":
                out.append(str(self._rng.randint(0, 9)))
            else:
                out.append(ch)
        return "".join(out)

    def date_between(self, start_date="-2y", end_date="today"):
        today = datetime.date(2026, 3, 15)
        days_back = 730 if isinstance(start_date, str) else 365
        offset = self._rng.randint(0, days_back)
        return today - datetime.timedelta(days=offset)
'''

_TORCH_INIT_CODE = r'''
import math
import numpy as np

float32 = np.float32
float64 = np.float64
int64 = np.int64
int32 = np.int32
long = np.int64
bool_ = np.bool_

_grad_enabled = True


def is_grad_enabled():
    return _grad_enabled


class no_grad:
    def __enter__(self):
        global _grad_enabled
        self.prev = _grad_enabled
        _grad_enabled = False
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        global _grad_enabled
        _grad_enabled = self.prev


class Generator:
    def __init__(self, device="cpu"):
        self.device = device
        self._seed = 42

    def manual_seed(self, seed):
        self._seed = int(seed)
        np.random.seed(self._seed)
        return self


def manual_seed(seed=42):
    np.random.seed(int(seed))


def _unbroadcast(grad, shape):
    if grad.shape == shape:
        return grad
    while len(grad.shape) > len(shape):
        grad = grad.sum(axis=0)
    for i, dim in enumerate(shape):
        if dim == 1 and grad.shape[i] != 1:
            grad = grad.sum(axis=i, keepdims=True)
    return grad


def _as_tensor(val, dtype=None):
    if isinstance(val, Tensor):
        return val
    if dtype is None:
        arr = np.asarray(val)
        if np.issubdtype(arr.dtype, np.bool_):
            dtype = np.bool_
        elif np.issubdtype(arr.dtype, np.integer):
            dtype = np.int64
        else:
            dtype = np.float32
    return Tensor(val, requires_grad=False, dtype=dtype)


class Tensor:
    def __init__(self, data, requires_grad=False, dtype=np.float32, _children=(), _op=""):
        if isinstance(data, Tensor):
            arr = data.data.astype(dtype, copy=True) if dtype is not None else data.data.copy()
        else:
            arr = np.asarray(data, dtype=dtype)
        self.data = arr
        self.requires_grad = bool(requires_grad and np.issubdtype(arr.dtype, np.floating))
        self.grad = None
        self._backward = lambda: None
        self._prev = set(_children)
        self._op = _op

    @property
    def shape(self):
        return self.data.shape

    @property
    def ndim(self):
        return self.data.ndim

    @property
    def dtype(self):
        return self.data.dtype

    @property
    def T(self):
        return self.transpose(-2, -1)

    def size(self, dim=None):
        return self.data.shape if dim is None else self.data.shape[dim]

    def numel(self):
        return int(self.data.size)

    def detach(self):
        return Tensor(self.data.copy(), requires_grad=False, dtype=self.data.dtype)

    def clone(self):
        return Tensor(self.data.copy(), requires_grad=self.requires_grad, dtype=self.data.dtype)

    def float(self):
        return Tensor(self.data.astype(np.float32), requires_grad=self.requires_grad, dtype=np.float32)

    def long(self):
        return Tensor(self.data.astype(np.int64), requires_grad=False, dtype=np.int64)

    def int(self):
        return Tensor(self.data.astype(np.int32), requires_grad=False, dtype=np.int32)

    def bool(self):
        return Tensor(self.data.astype(np.bool_), requires_grad=False, dtype=np.bool_)

    def to(self, *args, **kwargs):
        dtype = kwargs.get("dtype", None)
        for arg in args:
            if isinstance(arg, type) or arg in (np.float32, np.float64, np.int64, np.int32, np.bool_):
                dtype = arg
        if dtype is not None:
            return Tensor(self.data.astype(dtype), requires_grad=self.requires_grad, dtype=dtype)
        return self

    def numpy(self):
        return self.data.copy()

    def tolist(self):
        return self.data.tolist()

    def item(self):
        val = self.data.reshape(-1)[0]
        if np.issubdtype(self.data.dtype, np.bool_):
            return bool(val)
        if np.issubdtype(self.data.dtype, np.integer):
            return int(val)
        return float(val)

    def zero_grad(self):
        self.grad = None

    def _accum_grad(self, g):
        if self.grad is None:
            self.grad = np.zeros_like(self.data, dtype=np.float32)
        self.grad += _unbroadcast(np.asarray(g, dtype=np.float32), self.data.shape)

    def backward(self, gradient=None):
        topo = []
        visited = set()

        def build(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build(child)
                topo.append(v)

        build(self)
        if gradient is None:
            self.grad = np.ones_like(self.data, dtype=np.float32)
        else:
            self.grad = np.asarray(gradient, dtype=np.float32)

        for node in reversed(topo):
            node._backward()

    def __repr__(self):
        return f"Tensor(shape={self.data.shape}, dtype={self.data.dtype})"

    def __len__(self):
        return self.data.shape[0]

    def __getitem__(self, idx):
        if isinstance(idx, tuple):
            key = tuple(k.data if isinstance(k, Tensor) else k for k in idx)
        else:
            key = idx.data if isinstance(idx, Tensor) else idx
        out_data = self.data[key]
        req = _grad_enabled and self.requires_grad
        out = Tensor(out_data, requires_grad=req, dtype=self.data.dtype, _children=(self,) if req else (), _op="getitem")
        if req:
            def _bw():
                if self.requires_grad:
                    if self.grad is None:
                        self.grad = np.zeros_like(self.data, dtype=np.float32)
                    if isinstance(key, (np.ndarray, list)) or (
                        isinstance(key, tuple) and any(isinstance(k, (np.ndarray, list)) for k in key)
                    ):
                        np.add.at(self.grad, key, out.grad)
                    else:
                        self.grad[key] += out.grad
            out._backward = _bw
        return out

    def __setitem__(self, idx, value):
        key = tuple(k.data if isinstance(k, Tensor) else k for k in idx) if isinstance(idx, tuple) else (idx.data if isinstance(idx, Tensor) else idx)
        val = value.data if isinstance(value, Tensor) else value
        self.data[key] = val

    def reshape(self, *shape):
        if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
            shape = tuple(shape[0])
        req = _grad_enabled and self.requires_grad
        out = Tensor(self.data.reshape(shape), requires_grad=req, dtype=self.data.dtype, _children=(self,) if req else (), _op="reshape")
        if req:
            orig_shape = self.data.shape
            def _bw():
                if self.requires_grad:
                    self._accum_grad(out.grad.reshape(orig_shape))
            out._backward = _bw
        return out

    def view(self, *shape):
        return self.reshape(*shape)

    def expand(self, *shape):
        if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
            shape = tuple(shape[0])
        return Tensor(np.broadcast_to(self.data, shape).copy(), requires_grad=False, dtype=self.data.dtype)

    def transpose(self, dim0, dim1):
        req = _grad_enabled and self.requires_grad
        out = Tensor(np.swapaxes(self.data, dim0, dim1), requires_grad=req, dtype=self.data.dtype, _children=(self,) if req else (), _op="transpose")
        if req:
            def _bw():
                if self.requires_grad:
                    self._accum_grad(np.swapaxes(out.grad, dim0, dim1))
            out._backward = _bw
        return out

    def unsqueeze(self, dim):
        norm_dim = dim if dim >= 0 else self.data.ndim + 1 + dim
        return self.reshape(*(self.data.shape[:norm_dim] + (1,) + self.data.shape[norm_dim:]))

    def squeeze(self, dim=None):
        if dim is not None:
            norm_dim = dim if dim >= 0 else self.data.ndim + dim
            if self.data.shape[norm_dim] != 1:
                return self
            arr = np.squeeze(self.data, axis=norm_dim)
        else:
            arr = np.squeeze(self.data)
        return self.reshape(arr.shape)

    def __add__(self, other):
        other = _as_tensor(other)
        req = _grad_enabled and (self.requires_grad or other.requires_grad)
        out = Tensor(self.data + other.data, requires_grad=req, dtype=np.result_type(self.data.dtype, other.data.dtype), _children=(self, other) if req else (), _op="add")
        if req:
            def _bw():
                if self.requires_grad:
                    self._accum_grad(out.grad)
                if other.requires_grad:
                    other._accum_grad(out.grad)
            out._backward = _bw
        return out

    def __radd__(self, other):
        return self.__add__(other)

    def __neg__(self):
        return self * (-1.0)

    def __sub__(self, other):
        other = _as_tensor(other)
        return self + (-other)

    def __rsub__(self, other):
        other = _as_tensor(other)
        return other + (-self)

    def __mul__(self, other):
        other = _as_tensor(other)
        req = _grad_enabled and (self.requires_grad or other.requires_grad)
        out = Tensor(self.data * other.data, requires_grad=req, dtype=np.result_type(self.data.dtype, other.data.dtype), _children=(self, other) if req else (), _op="mul")
        if req:
            def _bw():
                if self.requires_grad:
                    self._accum_grad(other.data * out.grad)
                if other.requires_grad:
                    other._accum_grad(self.data * out.grad)
            out._backward = _bw
        return out

    def __rmul__(self, other):
        return self.__mul__(other)

    def __truediv__(self, other):
        other = _as_tensor(other, dtype=np.float32)
        req = _grad_enabled and (self.requires_grad or other.requires_grad)
        out = Tensor(self.data.astype(np.float32) / other.data.astype(np.float32), requires_grad=req, dtype=np.float32, _children=(self, other) if req else (), _op="div")
        if req:
            def _bw():
                if self.requires_grad:
                    self._accum_grad(out.grad / other.data)
                if other.requires_grad:
                    other._accum_grad(-out.grad * self.data / (other.data ** 2))
            out._backward = _bw
        return out

    def __rtruediv__(self, other):
        other = _as_tensor(other, dtype=np.float32)
        return other.__truediv__(self)

    def __pow__(self, exponent):
        exp_val = exponent.data if isinstance(exponent, Tensor) else float(exponent)
        req = _grad_enabled and self.requires_grad
        out = Tensor(self.data.astype(np.float32) ** exp_val, requires_grad=req, dtype=np.float32, _children=(self,) if req else (), _op="pow")
        if req:
            def _bw():
                if self.requires_grad:
                    self._accum_grad(out.grad * exp_val * (self.data.astype(np.float32) ** (exp_val - 1.0)))
            out._backward = _bw
        return out

    def __matmul__(self, other):
        other = _as_tensor(other, dtype=self.data.dtype)
        req = _grad_enabled and (self.requires_grad or other.requires_grad)
        out = Tensor(self.data @ other.data, requires_grad=req, _children=(self, other) if req else (), _op="matmul")
        if req:
            def _bw():
                if self.requires_grad:
                    if other.data.ndim == 1:
                        self._accum_grad(np.outer(out.grad, other.data))
                    else:
                        self._accum_grad(out.grad @ np.swapaxes(other.data, -1, -2))
                if other.requires_grad:
                    if self.data.ndim == 1:
                        other._accum_grad(np.outer(self.data, out.grad))
                    else:
                        other._accum_grad(np.swapaxes(self.data, -1, -2) @ out.grad)
            out._backward = _bw
        return out

    def __gt__(self, other):
        val = other.data if isinstance(other, Tensor) else other
        return Tensor(self.data > val, requires_grad=False, dtype=np.bool_)

    def __ge__(self, other):
        val = other.data if isinstance(other, Tensor) else other
        return Tensor(self.data >= val, requires_grad=False, dtype=np.bool_)

    def __lt__(self, other):
        val = other.data if isinstance(other, Tensor) else other
        return Tensor(self.data < val, requires_grad=False, dtype=np.bool_)

    def __le__(self, other):
        val = other.data if isinstance(other, Tensor) else other
        return Tensor(self.data <= val, requires_grad=False, dtype=np.bool_)

    def __hash__(self):
        return object.__hash__(self)

    def __eq__(self, other):
        val = other.data if isinstance(other, Tensor) else other
        return Tensor(self.data == val, requires_grad=False, dtype=np.bool_)

    def __ne__(self, other):
        val = other.data if isinstance(other, Tensor) else other
        return Tensor(self.data != val, requires_grad=False, dtype=np.bool_)

    def __and__(self, other):
        val = other.data if isinstance(other, Tensor) else other
        return Tensor(np.logical_and(self.data, val), requires_grad=False, dtype=np.bool_)

    def __or__(self, other):
        val = other.data if isinstance(other, Tensor) else other
        return Tensor(np.logical_or(self.data, val), requires_grad=False, dtype=np.bool_)

    def sum(self, dim=None, keepdim=False):
        req = _grad_enabled and self.requires_grad
        res = self.data.sum(axis=dim, keepdims=keepdim)
        is_int_or_bool = np.issubdtype(self.data.dtype, np.integer) or np.issubdtype(self.data.dtype, np.bool_)
        res_dtype = np.int64 if is_int_or_bool else np.float32
        out = Tensor(res, requires_grad=req, dtype=res_dtype, _children=(self,) if req else (), _op="sum")
        if req:
            def _bw():
                g = out.grad
                if dim is not None and not keepdim:
                    g = np.expand_dims(g, axis=dim)
                self._accum_grad(np.broadcast_to(g, self.data.shape))
            out._backward = _bw
        return out

    def cumsum(self, dim=0):
        res = np.cumsum(self.data, axis=dim)
        return Tensor(res, requires_grad=False, dtype=res.dtype)

    def mean(self, dim=None, keepdim=False):
        n = self.data.size if dim is None else self.data.shape[dim]
        return self.float().sum(dim=dim, keepdim=keepdim) * (1.0 / float(n))

    def std(self, dim=None, unbiased=True, keepdim=False):
        ddof = 1 if unbiased else 0
        res = np.std(self.data.astype(np.float32), axis=dim, ddof=ddof, keepdims=keepdim)
        return Tensor(res, requires_grad=False, dtype=np.float32)

    def max(self, dim=None, keepdim=False):
        if dim is None:
            return Tensor(np.max(self.data), requires_grad=False, dtype=self.data.dtype)
        vals = Tensor(np.max(self.data, axis=dim, keepdims=keepdim), requires_grad=False, dtype=self.data.dtype)
        idxs = Tensor(np.argmax(self.data, axis=dim, keepdims=keepdim), requires_grad=False, dtype=np.int64)
        return vals, idxs

    def min(self, dim=None, keepdim=False):
        if dim is None:
            return Tensor(np.min(self.data), requires_grad=False, dtype=self.data.dtype)
        vals = Tensor(np.min(self.data, axis=dim, keepdims=keepdim), requires_grad=False, dtype=self.data.dtype)
        idxs = Tensor(np.argmin(self.data, axis=dim, keepdims=keepdim), requires_grad=False, dtype=np.int64)
        return vals, idxs

    def relu(self):
        return relu(self)

    def sigmoid(self):
        return sigmoid(self)

    def tanh(self):
        return tanh(self)

    def softmax(self, dim=-1):
        return softmax(self, dim=dim)

    def log(self):
        return Tensor(np.log(np.clip(self.data.astype(np.float32), 1e-12, None)), requires_grad=False, dtype=np.float32)

    def log1p(self):
        return Tensor(np.log1p(self.data.astype(np.float32)), requires_grad=False, dtype=np.float32)

    def exp(self):
        return Tensor(np.exp(np.clip(self.data.astype(np.float32), -30.0, 30.0)), requires_grad=False, dtype=np.float32)

    def sqrt(self):
        return Tensor(np.sqrt(np.maximum(self.data.astype(np.float32), 0.0)), requires_grad=False, dtype=np.float32)

    def abs(self):
        return Tensor(np.abs(self.data), requires_grad=False, dtype=self.data.dtype)

    def round(self, decimals=0):
        return Tensor(np.round(self.data, decimals=decimals), requires_grad=False, dtype=self.data.dtype)

    def argmax(self, dim=None):
        return argmax(self, dim=dim)

    def clamp(self, min=None, max=None):
        req = _grad_enabled and self.requires_grad
        lo = min.data if isinstance(min, Tensor) else min
        hi = max.data if isinstance(max, Tensor) else max
        clipped = np.clip(self.data, lo if lo is not None else -np.inf, hi if hi is not None else np.inf)
        out = Tensor(clipped, requires_grad=req, dtype=self.data.dtype, _children=(self,) if req else (), _op="clamp")
        if req:
            mask = np.ones_like(self.data, dtype=np.float32)
            if lo is not None:
                mask = mask * (self.data >= lo)
            if hi is not None:
                mask = mask * (self.data <= hi)
            def _bw():
                if self.requires_grad:
                    self._accum_grad(out.grad * mask)
            out._backward = _bw
        return out


def clamp(x, min=None, max=None):
    return _as_tensor(x).clamp(min=min, max=max)


def tensor(data, requires_grad=False, dtype=None):
    if dtype is None:
        arr = np.asarray(data)
        if np.issubdtype(arr.dtype, np.bool_):
            dtype = np.bool_
        elif np.issubdtype(arr.dtype, np.integer):
            dtype = np.int64
        else:
            dtype = np.float32
    return Tensor(data, requires_grad=requires_grad, dtype=dtype)


def from_numpy(arr):
    return Tensor(np.asarray(arr), requires_grad=False, dtype=np.float32 if np.issubdtype(arr.dtype, np.floating) else arr.dtype)


def zeros(*shape, requires_grad=False, dtype=np.float32):
    if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
        shape = tuple(shape[0])
    return Tensor(np.zeros(shape, dtype=dtype), requires_grad=requires_grad, dtype=dtype)


def ones(*shape, requires_grad=False, dtype=np.float32):
    if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
        shape = tuple(shape[0])
    return Tensor(np.ones(shape, dtype=dtype), requires_grad=requires_grad, dtype=dtype)


def eye(n, dtype=np.float32):
    return Tensor(np.eye(int(n), dtype=dtype), requires_grad=False, dtype=dtype)


def full(shape, fill_value, dtype=np.float32):
    return Tensor(np.full(shape, fill_value, dtype=dtype), requires_grad=False, dtype=dtype)


def randn(*shape, requires_grad=False, dtype=np.float32):
    if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
        shape = tuple(shape[0])
    return Tensor(np.random.randn(*shape).astype(dtype), requires_grad=requires_grad, dtype=dtype)


def rand(*shape, requires_grad=False, dtype=np.float32):
    if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
        shape = tuple(shape[0])
    return Tensor(np.random.rand(*shape).astype(dtype), requires_grad=requires_grad, dtype=dtype)


def randint(low, high=None, size=(1,), dtype=np.int64):
    if high is None:
        low, high = 0, low
    elif isinstance(high, (tuple, list)):
        size = tuple(high)
        low, high = 0, low
    return Tensor(np.random.randint(low, high, size=size, dtype=dtype), requires_grad=False, dtype=dtype)


def arange(*args, dtype=None):
    arr = np.arange(*args, dtype=dtype)
    if np.issubdtype(arr.dtype, np.integer):
        arr = arr.astype(np.int64)
    elif np.issubdtype(arr.dtype, np.floating):
        arr = arr.astype(np.float32)
    return Tensor(arr, requires_grad=False, dtype=arr.dtype)


def linspace(start, end, steps, dtype=np.float32):
    return Tensor(np.linspace(start, end, int(steps), dtype=dtype), requires_grad=False, dtype=dtype)


def triu(x, diagonal=0):
    x_t = _as_tensor(x)
    return Tensor(np.triu(x_t.data, k=diagonal), requires_grad=False, dtype=x_t.data.dtype)


def tril(x, diagonal=0):
    x_t = _as_tensor(x)
    return Tensor(np.tril(x_t.data, k=diagonal), requires_grad=False, dtype=x_t.data.dtype)


def where(cond, x, y):
    c_arr = cond.data if isinstance(cond, Tensor) else np.asarray(cond)
    x_arr = x.data if isinstance(x, Tensor) else x
    y_arr = y.data if isinstance(y, Tensor) else y
    out = np.where(c_arr, x_arr, y_arr)
    return Tensor(out, requires_grad=False, dtype=out.dtype)


def log(x):
    return _as_tensor(x).log()


def log1p(x):
    return _as_tensor(x).log1p()


def exp(x):
    return _as_tensor(x).exp()


def sqrt(x):
    return _as_tensor(x).sqrt()


def abs(x):
    return _as_tensor(x).abs()


def round(x, decimals=0):
    return _as_tensor(x).round(decimals=decimals)


def maximum(x, y):
    xt, yt = _as_tensor(x), _as_tensor(y)
    return Tensor(np.maximum(xt.data, yt.data), requires_grad=False, dtype=xt.data.dtype)


def minimum(x, y):
    xt, yt = _as_tensor(x), _as_tensor(y)
    return Tensor(np.minimum(xt.data, yt.data), requires_grad=False, dtype=xt.data.dtype)


def cat(tensors, dim=0):
    tensors = [_as_tensor(t) for t in tensors]
    req = _grad_enabled and any(t.requires_grad for t in tensors)
    cat_dtype = tensors[0].data.dtype
    out = Tensor(np.concatenate([t.data for t in tensors], axis=dim), requires_grad=req, dtype=cat_dtype, _children=tuple(tensors) if req else (), _op="cat")
    if req:
        sizes = [t.data.shape[dim] for t in tensors]
        splits = np.cumsum(sizes[:-1])
        def _bw():
            parts = np.split(out.grad, splits, axis=dim)
            for t, part in zip(tensors, parts):
                if t.requires_grad:
                    t._accum_grad(part)
        out._backward = _bw
    return out


def relu(x):
    x = _as_tensor(x)
    req = _grad_enabled and x.requires_grad
    mask = x.data > 0
    out = Tensor(np.where(mask, x.data, 0.0), requires_grad=req, _children=(x,) if req else (), _op="relu")
    if req:
        def _bw():
            if x.requires_grad:
                x._accum_grad(out.grad * mask.astype(np.float32))
        out._backward = _bw
    return out


def sigmoid(x):
    x = _as_tensor(x)
    req = _grad_enabled and x.requires_grad
    clipped = np.clip(x.data, -30.0, 30.0)
    s = 1.0 / (1.0 + np.exp(-clipped))
    out = Tensor(s, requires_grad=req, _children=(x,) if req else (), _op="sigmoid")
    if req:
        def _bw():
            if x.requires_grad:
                x._accum_grad(out.grad * s * (1.0 - s))
        out._backward = _bw
    return out


def tanh(x):
    x = _as_tensor(x)
    req = _grad_enabled and x.requires_grad
    t = np.tanh(x.data)
    out = Tensor(t, requires_grad=req, _children=(x,) if req else (), _op="tanh")
    if req:
        def _bw():
            if x.requires_grad:
                x._accum_grad(out.grad * (1.0 - t * t))
        out._backward = _bw
    return out


def softmax(x, dim=-1):
    x = _as_tensor(x)
    req = _grad_enabled and x.requires_grad
    shifted = x.data - np.max(x.data, axis=dim, keepdims=True)
    exps = np.exp(np.clip(shifted, -30.0, 30.0))
    sm = exps / np.sum(exps, axis=dim, keepdims=True)
    out = Tensor(sm, requires_grad=req, _children=(x,) if req else (), _op="softmax")
    if req:
        def _bw():
            if x.requires_grad:
                dot = np.sum(out.grad * sm, axis=dim, keepdims=True)
                x._accum_grad(sm * (out.grad - dot))
        out._backward = _bw
    return out


def mean(x, dim=None, keepdim=False):
    return _as_tensor(x).mean(dim=dim, keepdim=keepdim)


def std(x, dim=None, unbiased=True, keepdim=False):
    return _as_tensor(x).std(dim=dim, unbiased=unbiased, keepdim=keepdim)


def sum(x, dim=None, keepdim=False):
    return _as_tensor(x).sum(dim=dim, keepdim=keepdim)


def cumsum(x, dim=0):
    return _as_tensor(x).cumsum(dim=dim)


def stack(tensors, dim=0):
    tensors = [_as_tensor(t) for t in tensors]
    return cat([t.unsqueeze(dim) for t in tensors], dim=dim)


def argmax(x, dim=None):
    return Tensor(np.argmax(_as_tensor(x).data, axis=dim), requires_grad=False, dtype=np.int64)


from . import nn
from . import optim
from . import utils
'''

_TORCH_NN_CODE = r'''
import math
import numpy as np
from torch import Tensor, _as_tensor, _grad_enabled, relu, sigmoid, tanh, softmax


class Parameter(Tensor):
    def __init__(self, data):
        super().__init__(data, requires_grad=True, dtype=np.float32)


class Module:
    def __init__(self):
        object.__setattr__(self, "_parameters", {})
        object.__setattr__(self, "_modules", {})
        object.__setattr__(self, "training", True)

    def __setattr__(self, name, value):
        if isinstance(value, Parameter):
            self._parameters[name] = value
        elif isinstance(value, Module):
            self._modules[name] = value
        elif isinstance(value, (list, tuple)):
            for idx, item in enumerate(value):
                if isinstance(item, Module):
                    self._modules[f"{name}_{idx}"] = item
        object.__setattr__(self, name, value)

    def parameters(self):
        params = list(self._parameters.values())
        for mod in self._modules.values():
            params.extend(mod.parameters())
        seen = set()
        unique = []
        for p in params:
            if id(p) not in seen:
                seen.add(id(p))
                unique.append(p)
        return unique

    def zero_grad(self):
        for p in self.parameters():
            p.zero_grad()

    def train(self, mode=True):
        self.training = bool(mode)
        for mod in self._modules.values():
            mod.train(mode)
        return self

    def eval(self):
        return self.train(False)

    def __call__(self, *args, **kwargs):
        return self.forward(*args, **kwargs)


class Linear(Module):
    def __init__(self, in_features, out_features, bias=True):
        super().__init__()
        bound = 1.0 / math.sqrt(max(1, in_features))
        w = np.random.uniform(-bound, bound, size=(in_features, out_features)).astype(np.float32)
        self.weight = Parameter(w)
        self.bias = Parameter(np.zeros((out_features,), dtype=np.float32)) if bias else None

    def forward(self, x):
        x = _as_tensor(x)
        out = x @ self.weight
        if self.bias is not None:
            out = out + self.bias
        return out


class Embedding(Module):
    def __init__(self, num_embeddings, embedding_dim):
        super().__init__()
        w = (np.random.randn(num_embeddings, embedding_dim) * 0.25).astype(np.float32)
        self.weight = Parameter(w)

    def forward(self, indices):
        idx = indices.data.astype(np.int64) if isinstance(indices, Tensor) else np.asarray(indices, dtype=np.int64)
        return self.weight[idx]


class LayerNorm(Module):
    def __init__(self, normalized_shape, eps=1e-5):
        super().__init__()
        d = normalized_shape if isinstance(normalized_shape, int) else normalized_shape[-1]
        self.eps = eps
        self.gamma = Parameter(np.ones((d,), dtype=np.float32))
        self.beta = Parameter(np.zeros((d,), dtype=np.float32))

    def forward(self, x):
        x = _as_tensor(x)
        mean = x.mean(dim=-1, keepdim=True)
        diff = x - mean
        var = (diff * diff).mean(dim=-1, keepdim=True)
        std_inv = Tensor(1.0 / np.sqrt(var.data + self.eps), requires_grad=False)
        normed = diff * std_inv
        return normed * self.gamma + self.beta


class ReLU(Module):
    def forward(self, x):
        return relu(x)


class Sigmoid(Module):
    def forward(self, x):
        return sigmoid(x)


class Tanh(Module):
    def forward(self, x):
        return tanh(x)


class Dropout(Module):
    def __init__(self, p=0.1):
        super().__init__()
        self.p = float(p)

    def forward(self, x):
        x = _as_tensor(x)
        if not self.training or self.p <= 0.0:
            return x
        keep = 1.0 - self.p
        mask = (np.random.rand(*x.data.shape) >= self.p).astype(np.float32) / keep
        return x * Tensor(mask, requires_grad=False)


class Sequential(Module):
    def __init__(self, *layers):
        super().__init__()
        self._seq = list(layers)
        for i, layer in enumerate(self._seq):
            self._modules[str(i)] = layer

    def forward(self, x):
        for layer in self._seq:
            x = layer(x)
        return x


class ModuleList(Module):
    def __init__(self, modules=()):
        super().__init__()
        self._items = list(modules)
        for i, mod in enumerate(self._items):
            self._modules[str(i)] = mod

    def __iter__(self):
        return iter(self._items)

    def __len__(self):
        return len(self._items)

    def __getitem__(self, idx):
        return self._items[idx]


class BCEWithLogitsLoss(Module):
    def __init__(self, pos_weight=None):
        super().__init__()
        if isinstance(pos_weight, Tensor):
            self.pos_weight = float(pos_weight.item())
        elif pos_weight is not None:
            self.pos_weight = float(pos_weight)
        else:
            self.pos_weight = 1.0

    def forward(self, logits, targets):
        logits = _as_tensor(logits)
        t = targets.data.astype(np.float32) if isinstance(targets, Tensor) else np.asarray(targets, dtype=np.float32)
        z = logits.data
        loss_arr = np.maximum(z, 0.0) - z * t + np.log1p(np.exp(-np.abs(z)))
        weights = np.where(t > 0.5, self.pos_weight, 1.0)
        loss_val = float(np.mean(loss_arr * weights))
        req = _grad_enabled and logits.requires_grad
        out = Tensor(np.array(loss_val, dtype=np.float32), requires_grad=req, _children=(logits,) if req else (), _op="bce_logits")
        if req:
            sig = 1.0 / (1.0 + np.exp(-np.clip(z, -30.0, 30.0)))
            scale = weights / float(z.size)
            def _bw():
                if logits.requires_grad:
                    logits._accum_grad(out.grad * (sig - t) * scale)
            out._backward = _bw
        return out


class MSELoss(Module):
    def forward(self, pred, target):
        pred = _as_tensor(pred)
        target = _as_tensor(target)
        diff = pred - target
        return (diff * diff).mean()


from . import functional
'''

_TORCH_OPTIM_CODE = r'''
import numpy as np


class Adam:
    def __init__(self, params, lr=1e-3, betas=(0.9, 0.999), eps=1e-8, weight_decay=0.0):
        self.params = list(params)
        self.lr = float(lr)
        self.b1, self.b2 = betas
        self.eps = float(eps)
        self.weight_decay = float(weight_decay)
        self.t = 0
        self.m = [np.zeros_like(p.data, dtype=np.float32) for p in self.params]
        self.v = [np.zeros_like(p.data, dtype=np.float32) for p in self.params]

    def zero_grad(self):
        for p in self.params:
            p.zero_grad()

    def step(self):
        self.t += 1
        bc1 = 1.0 - (self.b1 ** self.t)
        bc2 = 1.0 - (self.b2 ** self.t)
        for i, p in enumerate(self.params):
            if p.grad is None:
                continue
            g = p.grad
            if self.weight_decay != 0.0:
                g = g + self.weight_decay * p.data
            self.m[i] = self.b1 * self.m[i] + (1.0 - self.b1) * g
            self.v[i] = self.b2 * self.v[i] + (1.0 - self.b2) * (g * g)
            m_hat = self.m[i] / bc1
            v_hat = self.v[i] / bc2
            p.data = (p.data - self.lr * m_hat / (np.sqrt(v_hat) + self.eps)).astype(np.float32)


class SGD:
    def __init__(self, params, lr=1e-2, momentum=0.0, weight_decay=0.0):
        self.params = list(params)
        self.lr = float(lr)
        self.momentum = float(momentum)
        self.weight_decay = float(weight_decay)
        self.buf = [np.zeros_like(p.data, dtype=np.float32) for p in self.params]

    def zero_grad(self):
        for p in self.params:
            p.zero_grad()

    def step(self):
        for i, p in enumerate(self.params):
            if p.grad is None:
                continue
            g = p.grad + self.weight_decay * p.data
            if self.momentum != 0.0:
                self.buf[i] = self.momentum * self.buf[i] + g
                g = self.buf[i]
            p.data = (p.data - self.lr * g).astype(np.float32)
'''

_TORCH_DATA_CODE = r'''
import numpy as np
from torch import Tensor, _as_tensor


class TensorDataset:
    def __init__(self, *tensors):
        self.tensors = [_as_tensor(t) for t in tensors]

    def __len__(self):
        return len(self.tensors[0])

    def __getitem__(self, idx):
        return tuple(t[idx] for t in self.tensors)


class DataLoader:
    def __init__(self, dataset, batch_size=64, shuffle=False):
        self.dataset = dataset
        self.batch_size = int(batch_size)
        self.shuffle = bool(shuffle)

    def __iter__(self):
        n = len(self.dataset)
        indices = np.arange(n)
        if self.shuffle:
            np.random.shuffle(indices)
        for start in range(0, n, self.batch_size):
            batch_idx = indices[start:start + self.batch_size]
            yield tuple(Tensor(t.data[batch_idx], requires_grad=False, dtype=t.data.dtype) for t in self.dataset.tensors)
'''

_TORCH_FUNCTIONAL_CODE = r'''
import numpy as np
from torch import Tensor, relu, sigmoid, softmax
from torch.nn import BCEWithLogitsLoss, MSELoss


def dropout(x, p=0.1, training=True):
    if not training or p <= 0.0:
        return x
    keep = 1.0 - float(p)
    mask = (np.random.rand(*x.data.shape) >= p).astype(np.float32) / keep
    return x * Tensor(mask, requires_grad=False)


def binary_cross_entropy_with_logits(logits, targets, pos_weight=None):
    return BCEWithLogitsLoss(pos_weight=pos_weight)(logits, targets)


def mse_loss(pred, target):
    return MSELoss()(pred, target)
'''

_TABFORMER_CODE = r'''
from dataclasses import dataclass
import math
import torch
import torch.nn as nn

__all__ = ["TabFormerConfig", "TabFormerGPT2"]


@dataclass
class TabFormerConfig:
    vocab_size: int = 16
    hidden_size: int = 16
    max_position_embeddings: int = 16
    num_hidden_layers: int = 1
    num_attention_heads: int = 1
    dropout: float = 0.0


class TabFormerGPT2(nn.Module):
    """Causal GPT-2 style TabFormer encoder for tabular transaction sequences."""

    def __init__(self, config: TabFormerConfig):
        super().__init__()
        self.config = config
        d_model = int(config.hidden_size)
        self.tok_emb = nn.Embedding(config.vocab_size, d_model)
        self.pos_emb = nn.Embedding(config.max_position_embeddings, d_model)
        self.amt_proj = nn.Linear(1, d_model)
        self.wq = nn.Linear(d_model, d_model, bias=False)
        self.wk = nn.Linear(d_model, d_model, bias=False)
        self.wv = nn.Linear(d_model, d_model, bias=False)
        self.norm = nn.LayerNorm(d_model)
        self.head = nn.Linear(d_model, 1)
        self.scale = math.sqrt(float(d_model))

    def forward(self, input_ids, continuous_feats, return_attn=False):
        batch_size, seq_len = input_ids.shape
        pos_ids = torch.arange(seq_len, dtype=torch.int64).unsqueeze(0).expand(batch_size, seq_len)
        x = (
            self.tok_emb(input_ids)
            + self.pos_emb(pos_ids)
            + self.amt_proj(continuous_feats.unsqueeze(-1))
        )
        q, k, v = self.wq(x), self.wk(x), self.wv(x)
        scores = (q @ k.transpose(-2, -1)) * (1.0 / self.scale)
        causal_mask = torch.triu(torch.ones((seq_len, seq_len), dtype=torch.float32) * -1e4, diagonal=1)
        attn = torch.softmax(scores + causal_mask, dim=-1)
        hidden = self.norm(x + (attn @ v))
        logits = self.head(hidden)
        if return_attn:
            return logits, attn
        return logits
'''

_MLFLOW_CODE = r'''
import time
import uuid

_ACTIVE_EXPERIMENT = "cardquant-default"
_ACTIVE_RUN = None
_RUN_HISTORY = []


def set_experiment(experiment_name: str):
    global _ACTIVE_EXPERIMENT
    _ACTIVE_EXPERIMENT = str(experiment_name)


class _RunContext:
    def __init__(self, run_name=None):
        self.run_id = uuid.uuid4().hex[:10]
        self.run_name = run_name or f"run-{self.run_id}"
        self.experiment = _ACTIVE_EXPERIMENT
        self.params = {}
        self.metrics = {}
        self.tags = {}
        self.start_time = time.time()

    def __enter__(self):
        global _ACTIVE_RUN
        _ACTIVE_RUN = self
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        global _ACTIVE_RUN
        elapsed_ms = int((time.time() - self.start_time) * 1000)
        _RUN_HISTORY.append(self)
        metric_str = ", ".join(f"{k}={v:.4f}" for k, v in self.metrics.items())
        print(
            f"[MLflow] exp='{self.experiment}' | run='{self.run_name}' ({self.run_id}) "
            f"| params={len(self.params)} | metrics=({metric_str}) | {elapsed_ms}ms"
        )
        _ACTIVE_RUN = None


def start_run(run_name=None):
    return _RunContext(run_name=run_name)


def log_param(key, value):
    if _ACTIVE_RUN is not None:
        _ACTIVE_RUN.params[str(key)] = value


def log_params(params: dict):
    if _ACTIVE_RUN is not None:
        for k, v in params.items():
            _ACTIVE_RUN.params[str(k)] = v


def log_metric(key, value, step=None):
    if _ACTIVE_RUN is not None:
        _ACTIVE_RUN.metrics[str(key)] = float(value)


def log_metrics(metrics: dict, step=None):
    if _ACTIVE_RUN is not None:
        for k, v in metrics.items():
            _ACTIVE_RUN.metrics[str(k)] = float(v)


def set_tag(key, value):
    if _ACTIVE_RUN is not None:
        _ACTIVE_RUN.tags[str(key)] = str(value)


def get_last_run():
    return _RUN_HISTORY[-1] if _RUN_HISTORY else None
'''

_PYTEST_CODE = r'''
import math
import time
import traceback

__all__ = ["approx", "raises", "main"]


class _ApproxVal:
    def __init__(self, expected, rel=1e-6, abs=1e-12):
        self.expected = float(expected)
        self.rel = float(rel)
        self.abs = float(abs)

    def __eq__(self, other):
        tol = max(self.abs, self.rel * abs(self.expected))
        return math.isclose(float(other), self.expected, abs_tol=tol)

    def __repr__(self):
        return f"approx({self.expected})"


def approx(expected, rel=1e-6, abs=1e-12):
    return _ApproxVal(expected, rel=rel, abs=abs)


class _RaisesContext:
    def __init__(self, expected_exc):
        self.expected_exc = expected_exc

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type is None:
            raise AssertionError(f"Expected {self.expected_exc} to be raised, but nothing was raised.")
        if issubclass(exc_type, self.expected_exc):
            return True
        return False


def raises(expected_exc):
    return _RaisesContext(expected_exc)


def main(args=None, namespace=None):
    import sys
    if namespace is not None:
        ns = namespace
    else:
        try:
            ns = sys._getframe(1).f_globals
        except Exception:
            ns = vars(sys.modules["__main__"])
    tests = [(name, fn) for name, fn in sorted(ns.items()) if name.startswith("test_") and callable(fn)]
    print("=" * 64)
    print(f"pytest session starts -- collected {len(tests)} item(s)")
    print("=" * 64)
    passed = 0
    failed = 0
    t0 = time.time()
    for name, fn in tests:
        try:
            fn()
            passed += 1
            print(f"{name} ... PASSED")
        except Exception as exc:
            failed += 1
            print(f"{name} ... FAILED: {exc}")
            traceback.print_exc()
    dur = time.time() - t0
    print("-" * 64)
    print(f"{passed} passed, {failed} failed in {dur:.2f}s")
    return 0 if failed == 0 else 1
'''

_FILES = {
    os.path.join(_SHIM_ROOT, "faker", "__init__.py"): _FAKER_CODE,
    os.path.join(_SHIM_ROOT, "torch", "__init__.py"): _TORCH_INIT_CODE,
    os.path.join(_SHIM_ROOT, "torch", "nn", "__init__.py"): _TORCH_NN_CODE,
    os.path.join(_SHIM_ROOT, "torch", "nn", "functional.py"): _TORCH_FUNCTIONAL_CODE,
    os.path.join(_SHIM_ROOT, "torch", "optim.py"): _TORCH_OPTIM_CODE,
    os.path.join(_SHIM_ROOT, "torch", "utils", "__init__.py"): "",
    os.path.join(_SHIM_ROOT, "torch", "utils", "data.py"): _TORCH_DATA_CODE,
    os.path.join(_SHIM_ROOT, "tabformer", "__init__.py"): _TABFORMER_CODE,
    os.path.join(_SHIM_ROOT, "mlflow", "__init__.py"): _MLFLOW_CODE,
    os.path.join(_SHIM_ROOT, "pytest", "__init__.py"): _PYTEST_CODE,
}

for _path, _src in _FILES.items():
    with open(_path, "w", encoding="utf-8") as _f:
        _f.write(_src)

if _SHIM_ROOT not in sys.path:
    sys.path.insert(0, _SHIM_ROOT)
