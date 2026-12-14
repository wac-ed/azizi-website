#!/bin/bash
# keep the local test server up
while true; do python3 -m http.server 8765 --directory /home/claude/dist >/dev/null 2>&1; sleep 1; done
