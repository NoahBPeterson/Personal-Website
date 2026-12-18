/*!

=========================================================
* BLK Design System React - v1.2.0
=========================================================

* Product Page: https://www.creative-tim.com/product/blk-design-system-react
* Copyright 2020 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/blk-design-system-react/blob/main/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/
import React, { useState } from "react";
import {Button, Card, CardBody, Row, Col } from "reactstrap";
import SyntaxHighlighter from '../../components/SyntaxHighlighter/SyntaxHighlighter';
import { loxExamples } from '../../examples/programs';
import { runLox } from './loxRunner';

export default function LoxInterpreterComponent() {
	const [programText, setProgramText] = useState('print "Hello, world!";');
	const [programResult, setProgramResult] = useState('');
	const [running, setRunning] = useState(false);

	const runProgram = async () => {
		if (running) return;
		setRunning(true);
		setProgramResult(programResult ? programResult : 'Loading the Lox interpreter…');
		try {
			setProgramResult(await runLox(programText));
		} catch (err) {
			setProgramResult(`Error: ${err instanceof Error ? err.message : String(err)}`);
		} finally {
			setRunning(false);
		}
	};

	const loadExample = async (index: number) => {
		const example = loxExamples[index];
		if (example) setProgramText(await example.load());
	};

	return (
	<>
		<Card>
			<CardBody>
				<SyntaxHighlighter 
					sourceCode={programText} 
					onChange={setProgramText}
				/>
			</CardBody>
		</Card>
		<Card className="mt-3">
			<CardBody>
				<textarea 
					className="form-control font-mono"
					style={{
						borderColor: "#8c3db9", 
						WebkitFilter: "brightness(1000%)", 
						border: "0.0625rem solid", 
						padding: "0.625rem", 
						fontSize: "1.1rem", 
						lineHeight: "1.5",
						height: "15rem",
						zIndex: 900,
						letterSpacing: "-0.01em",
						fontFeatureSettings: "'ss01' on, 'ss02' on, 'ss03' on, 'ss04' on, 'ss05' on",
						WebkitFontSmoothing: "antialiased",
						MozOsxFontSmoothing: "grayscale",
						background: "transparent",
						color: "#e5e5e5"
					}}
					id="output"
					readOnly
					value={programResult}
				/>
			</CardBody>
		</Card>
		<Row>
			<Col>
				<Button className="btn-round" color="primary" size="lg" onClick={() => runProgram()} disabled={running}>
					{running ? 'Running…' : 'Run'}
				</Button>
			</Col>
			<Col md="6" className="d-flex justify-content-end">
				<select  
					name="options"
					onChange={e => loadExample(parseInt(e.target.value))}
					className="form-control font-mono"
					style={{
						background: "#1a1a1a",
						color: "#e5e5e5",
						borderColor: "#8c3db9",
						border: "0.0625rem solid",
						padding: "0.75rem 1rem",
						fontSize: "1.1rem",
						cursor: "pointer",
						WebkitFontSmoothing: "antialiased",
						MozOsxFontSmoothing: "grayscale",
						fontFeatureSettings: "'ss01' on, 'ss02' on, 'ss03' on, 'ss04' on, 'ss05' on",
						height: "3.5rem",
						display: "flex",
						alignItems: "center",
						width: "auto",
						minWidth: "200px"
					}}
					aria-labelledby="navbarDropdownMenuLink"
				>
					<option value={-1} key={-1} style={{ 
						background: "#1a1a1a", 
						color: "#e5e5e5",
						padding: "0.75rem 1rem",
						height: "3rem",
						display: "flex",
						alignItems: "center"
					}}>Example Programs</option>
					{loxExamples.map((example, index) => (
						<option value={index} key={example.name} style={{
							background: "#1a1a1a",
							color: "#e5e5e5",
							cursor: "pointer",
							padding: "0.75rem 1rem",
							height: "3rem",
							display: "flex",
							alignItems: "center"
						}}>{example.name}</option>
					))}
				</select>
			</Col>
		</Row>	
	</>
);
}
