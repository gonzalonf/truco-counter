import { createEffect, createMemo } from 'solid-js';
import * as d3 from 'd3';

type D3Container = d3.Selection<HTMLDivElement, unknown, null, undefined>;

// container params
const squareSize = 60;
const padding = 20;
const strokeWidth = 3;
const color = '#feecbc';

// Battery saver optimized values
const batterySaverSquareSize = 50;
const batterySaverPadding = 15;
const batterySaverStrokeWidth = 2;

// Memoized configuration based on battery saver mode
const getVisualizationConfig = (batterySaver: boolean) => ({
    squareSize: batterySaver ? batterySaverSquareSize : squareSize,
    padding: batterySaver ? batterySaverPadding : padding,
    strokeWidth: batterySaver ? batterySaverStrokeWidth : strokeWidth,
    svgContainerWidth:
        (batterySaver ? batterySaverSquareSize : squareSize) +
        (batterySaver ? batterySaverPadding : padding) * 2 +
        (batterySaver ? batterySaverStrokeWidth : strokeWidth) * 2,
    svgContainerHeight: '100%',
});

/**
 * Draws a square with d3 which counts to 5
 */
function drawSquare(
    d3Container: D3Container,
    value: number,
    loopNumber = 0,
    config = getVisualizationConfig(false),
) {
    const coordinates = {
        x: 0 + config.padding,
        y: config.padding + loopNumber * config.squareSize + config.padding * loopNumber,
    };

    // Check the data value to determine which sides to paint and if diagonal line needed
    if (value > 0) {
        // Paint the left side
        d3Container
            .append('line')
            .attr('aria-label', 'unit line')
            .attr('stroke-width', config.strokeWidth)
            .style('stroke', color)
            .attr('x1', coordinates.x)
            .attr('y1', coordinates.y + config.squareSize)
            .attr('x2', coordinates.x)
            .attr('y2', coordinates.y);
    }

    if (value > 1) {
        // Paint the top side
        d3Container
            .append('line')
            .attr('aria-label', 'unit line')
            .attr('stroke-width', config.strokeWidth)
            .style('stroke', color)
            .attr('x1', coordinates.x)
            .attr('y1', coordinates.y)
            .attr('x2', coordinates.x + config.squareSize)
            .attr('y2', coordinates.y);
    }

    if (value > 2) {
        // Paint the right side
        d3Container
            .append('line')
            .attr('aria-label', 'unit line')
            .attr('stroke-width', config.strokeWidth)
            .style('stroke', color)
            .attr('x1', coordinates.x + config.squareSize)
            .attr('y1', coordinates.y)
            .attr('x2', coordinates.x + config.squareSize)
            .attr('y2', coordinates.y + config.squareSize);
    }

    if (value > 3) {
        // Paint the bottom side
        d3Container
            .append('line')
            .attr('aria-label', 'unit line')
            .attr('stroke-width', config.strokeWidth)
            .style('stroke', color)
            .attr('x1', coordinates.x + config.squareSize)
            .attr('y1', coordinates.y + config.squareSize)
            .attr('x2', coordinates.x)
            .attr('y2', coordinates.y + config.squareSize);
    }

    if (value > 4) {
        // Draw a diagonal line from lower left to upper right vertices
        d3Container
            .append('line')
            .attr('aria-label', 'unit line')
            .attr('stroke-width', config.strokeWidth)
            .style('stroke', color)
            .attr('x1', coordinates.x)
            .attr('y1', coordinates.y + config.squareSize)
            .attr('x2', coordinates.x + config.squareSize)
            .attr('y2', coordinates.y);
    }
}

const drawPoints = (ref: D3Container, points: number, batterySaver = false) => {
    const config = getVisualizationConfig(batterySaver);
    let currentTotal = points > 30 ? 15 : points > 15 ? points - 15 : points;

    for (let loop = 0; currentTotal > 0; loop++) {
        drawSquare(ref, currentTotal, loop, config);
        currentTotal -= 5;
    }
};

interface PointsVisualizerProps {
    count: number;
    batterySaver?: boolean;
}

const PointsVisualizer = (props: PointsVisualizerProps) => {
    let d3Ref!: HTMLDivElement;

    const config = createMemo(() => getVisualizationConfig(props.batterySaver ?? false));

    createEffect(
        () => ({
            count: props.count,
            batterySaver: props.batterySaver ?? false,
            config: config(),
        }),
        ({ count, batterySaver, config }) => {
            const svgContainer: D3Container = d3.select(d3Ref);

            if (svgContainer.selectAll('svg').empty()) {
                svgContainer
                    .append('svg')
                    .attr('width', config.svgContainerWidth)
                    .attr('height', config.svgContainerHeight);
            }

            drawPoints(svgContainer.select('svg'), count, batterySaver);

            return () => {
                svgContainer.selectAll('svg').remove();
            };
        },
    );

    return (
        <div
            ref={d3Ref}
            aria-label="Points graphical visualizer container"
            class="flex h-full w-full items-center justify-center pt-3"
        ></div>
    );
};

export default PointsVisualizer;
