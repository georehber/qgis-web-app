import threading
from inspect import isgenerator
from time import monotonic

from qgis.PyQt.QtCore import QObject, QTimer, pyqtSignal

SLICE = 0.02
WAIT_MS = 30


class Closed(Exception):
    pass


class _Box:
    def __init__(self, work):
        self.work = work
        self.done = threading.Event()
        self.value = None
        self.error = None

    def finish(self, value=None, error=None):
        self.value, self.error = value, error
        self.done.set()


class Bridge(QObject):
    asked = pyqtSignal(object)

    def __init__(self, parent=None):
        super().__init__(parent)
        self.closed = False
        self.active = []
        self.timer = QTimer(self)
        self.timer.setSingleShot(True)
        self.timer.timeout.connect(self._step)
        self.asked.connect(self._start)

    def ask(self, work):
        if self.closed:
            raise Closed()
        box = _Box(work)
        self.asked.emit(box)
        while not box.done.wait(0.5):
            if self.closed:
                raise Closed()
        if box.error is not None:
            raise box.error
        return box.value

    def close(self):
        self.closed = True
        self.timer.stop()
        for gen, box in self.active:
            gen.close()
            box.finish(error=Closed())
        self.active = []

    def _start(self, box):
        if self.closed:
            box.finish(error=Closed())
            return
        try:
            value = box.work()
        except Exception as e:
            box.finish(error=e)
            return
        if isgenerator(value):
            self.active.append((value, box))
            if not self.timer.isActive():
                self.timer.start(0)
        else:
            box.finish(value)

    def _step(self):
        if not self.active:
            return
        end = monotonic() + SLICE
        idle = 0
        while self.active and monotonic() < end and idle < len(self.active):
            gen, box = self.active.pop(0)
            try:
                idle = idle + 1 if next(gen) == "wait" else 0
                self.active.append((gen, box))
            except StopIteration as e:
                box.finish(e.value)
            except Exception as e:
                box.finish(error=e)
        if self.active:
            self.timer.start(WAIT_MS if idle >= len(self.active) else 0)
