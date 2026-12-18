import React from "react";
import { Card, CardBody, Row, Col } from "reactstrap";
import { ucodeExamples } from "../../examples/programs";

type UcodeEditorComponent = React.ComponentType<{
	value?: string;
	onChange?: (code: string) => void;
}>;

// Monaco is ~1MB gzipped; dynamic-import it from useEffect rather than via
// React.lazy + Suspense. renderToString can't resolve Suspense on the server,
// so lazy + Suspense emits a bailout marker that triggers React error #419
// ("server could not finish this Suspense boundary") on hydration. The effect
// path renders the same fallback on both server and client until the chunk
// loads, so hydration stays clean.

export default function UcodeLspComponent() {
	const [programText, setProgramText] = React.useState('// Try hovering over functions to see types!\nlet double = x => x * 2;\nlet nums = [1, 2, 3, 4, 5];\n\nlet doubled = map(nums, double);\nlet evens = filter(nums, x => x % 2 == 0);\n\nprintf("Doubled: %s\\n", join(", ", map(doubled, x => "" + x)));\nprintf("Evens: %s\\n", join(", ", map(evens, x => "" + x)));');
	const [UcodeEditor, setUcodeEditor] = React.useState<UcodeEditorComponent | null>(null);

	React.useEffect(() => {
		let cancelled = false;
		import("./UcodeEditor").then((mod) => {
			if (!cancelled) setUcodeEditor(() => mod.default);
		});
		return () => { cancelled = true; };
	}, []);

	const loadExample = async (index: number) => {
		const example = ucodeExamples[index];
		if (example) setProgramText(await example.load());
	};

	return (
		<>
			<Card>
				<CardBody>
					{UcodeEditor ? (
						<UcodeEditor value={programText} onChange={setProgramText} />
					) : (
						<div
							style={{
								height: "400px",
								width: "100%",
								border: "1px solid #333",
								borderRadius: 8,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								color: "#666",
							}}
						>
							Loading editor…
						</div>
					)}
				</CardBody>
			</Card>
			<Row>
				<Col />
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
						{ucodeExamples.map((example, index) => (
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



