# Intelligent University Course Registration System

Author: Hayden Sutton  
Course: Programming Languages and Paradigms
Project: Intelligent University Course System


## Requirements

- SWI-Prolog
- Racket
- Node.js and npm
- Web browser

Ensure all required programs are accessible through the system PATH.
--------------------------------

## Running Prolog Independently

From the main project directory, execute:

```
cd logic
swipl registration.pl
```

Once loaded, Prolog queries can be entered directly into the terminal.
--------------------------------

## Running Racket Independently

Open `functional/academic.rkt` in DrRacket and press Run. Functions can be tested through the interactions window.
--------------------------------

## University Query Language

The BNF grammar, derivation, and parse tree are located in the `grammar` directory. UQL commands can be 
executed through the integrated website.
--------------------------------

## Running the Website

The website implements the optional full client–server integration.

From the main project directory, execute:

```
cd server
npm install
node server.js
```

Once the server is running, open the following address in a web: http://localhost:3000