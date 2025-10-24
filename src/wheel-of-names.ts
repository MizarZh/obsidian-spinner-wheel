import { App, Modal } from 'obsidian';

export class WheelOfNamesModal extends Modal {
	private names: string[] = [];
	private canvas: HTMLCanvasElement;
	private ctx: CanvasRenderingContext2D;
	private inputElement: HTMLInputElement;
	private addButton: HTMLButtonElement;
	private spinButton: HTMLButtonElement;
	private namesList: HTMLElement;
	private isSpinning: boolean = false;
	private currentRotation: number = 0;
	private targetRotation: number = 0;
	private animationId: number | null = null;
	private colors: string[] = [
		'#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
		'#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
		'#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7BDE2'
	];

	constructor(app: App) {
		super(app);
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();

		// Create the main container
		const container = contentEl.createDiv('wheel-container');

		// Create title
		const title = container.createEl('h2', { text: 'Wheel of Names' });
		title.style.textAlign = 'center';
		title.style.marginBottom = '20px';

		// Create input section
		const inputSection = container.createDiv('input-section');
		inputSection.style.marginBottom = '20px';
		inputSection.style.display = 'flex';
		inputSection.style.gap = '10px';
		inputSection.style.alignItems = 'center';

		this.inputElement = inputSection.createEl('input', {
			type: 'text',
			placeholder: 'Enter a name...'
		}) as HTMLInputElement;
		this.inputElement.style.flex = '1';
		this.inputElement.style.padding = '8px';
		this.inputElement.style.border = '1px solid #ccc';
		this.inputElement.style.borderRadius = '4px';

		this.addButton = inputSection.createEl('button', { text: 'Add Name' }) as HTMLButtonElement;
		this.addButton.style.padding = '8px 16px';
		this.addButton.style.backgroundColor = '#4CAF50';
		this.addButton.style.color = 'white';
		this.addButton.style.border = 'none';
		this.addButton.style.borderRadius = '4px';
		this.addButton.style.cursor = 'pointer';

		// Create names list
		this.namesList = container.createDiv('names-list');
		this.namesList.style.marginBottom = '20px';
		this.namesList.style.maxHeight = '150px';
		this.namesList.style.overflowY = 'auto';
		this.namesList.style.border = '1px solid #ddd';
		this.namesList.style.borderRadius = '4px';
		this.namesList.style.padding = '10px';

		// Create wheel container
		const wheelContainer = container.createDiv('wheel-container');
		wheelContainer.style.display = 'flex';
		wheelContainer.style.flexDirection = 'column';
		wheelContainer.style.justifyContent = 'center';
		wheelContainer.style.alignItems = 'center';
		wheelContainer.style.marginBottom = '20px';
		wheelContainer.style.position = 'relative';

		// Create the canvas wheel
		this.canvas = wheelContainer.createEl('canvas') as HTMLCanvasElement;
		this.canvas.width = 300;
		this.canvas.height = 300;
		this.canvas.style.border = '4px solid #333';
		this.canvas.style.borderRadius = '50%';
		this.canvas.style.cursor = 'pointer';
		
		this.ctx = this.canvas.getContext('2d')!;

		// Create pointer
		const pointer = wheelContainer.createDiv('wheel-pointer');
		pointer.style.position = 'absolute';
		pointer.style.right = '-10px';
		pointer.style.top = '50%';
		pointer.style.transform = 'translateY(-50%)';
		pointer.style.width = '0';
		pointer.style.height = '0';
		pointer.style.borderRight = '20px solid #FF6B6B';
		pointer.style.borderTop = '15px solid transparent';
		pointer.style.borderBottom = '15px solid transparent';
		pointer.style.zIndex = '10';
		pointer.style.filter = 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))';

		// Create spin button
		this.spinButton = container.createEl('button', { text: 'Spin the Wheel!' }) as HTMLButtonElement;
		this.spinButton.style.display = 'block';
		this.spinButton.style.margin = '0 auto';
		this.spinButton.style.padding = '12px 24px';
		this.spinButton.style.fontSize = '16px';
		this.spinButton.style.backgroundColor = '#FF6B6B';
		this.spinButton.style.color = 'white';
		this.spinButton.style.border = 'none';
		this.spinButton.style.borderRadius = '8px';
		this.spinButton.style.cursor = 'pointer';
		this.spinButton.style.fontWeight = 'bold';

		// Add event listeners
		this.addButton.addEventListener('click', () => this.addName());
		this.inputElement.addEventListener('keypress', (e) => {
			if (e.key === 'Enter') {
				this.addName();
			}
		});
		this.spinButton.addEventListener('click', () => this.spinWheel());

		// Initialize wheel
		this.drawWheel();
	}

	onClose() {
		// Cancel any ongoing animation
		if (this.animationId) {
			cancelAnimationFrame(this.animationId);
			this.animationId = null;
		}
		
		const { contentEl } = this;
		contentEl.empty();
	}

	private addName() {
		const name = this.inputElement.value.trim();
		if (name && !this.names.includes(name)) {
			this.names.push(name);
			this.inputElement.value = '';
			this.updateNamesList();
			this.drawWheel();
		}
	}

	private updateNamesList() {
		this.namesList.empty();
		if (this.names.length === 0) {
			this.namesList.createEl('p', { text: 'No names added yet. Add some names to get started!' });
			this.namesList.style.textAlign = 'center';
			this.namesList.style.color = '#666';
			this.namesList.style.fontStyle = 'italic';
		} else {
			this.names.forEach((name, index) => {
				const nameItem = this.namesList.createDiv('name-item');
				nameItem.style.display = 'flex';
				nameItem.style.justifyContent = 'space-between';
				nameItem.style.alignItems = 'center';
				nameItem.style.padding = '5px 0';
				nameItem.style.borderBottom = '1px solid #eee';

				const nameText = nameItem.createEl('span', { text: name });
				nameText.style.flex = '1';

				const removeButton = nameItem.createEl('button', { text: '×' }) as HTMLButtonElement;
				removeButton.style.backgroundColor = '#ff4444';
				removeButton.style.color = 'white';
				removeButton.style.border = 'none';
				removeButton.style.borderRadius = '50%';
				removeButton.style.width = '24px';
				removeButton.style.height = '24px';
				removeButton.style.cursor = 'pointer';
				removeButton.style.fontSize = '16px';
				removeButton.style.lineHeight = '1';

				removeButton.addEventListener('click', () => {
					this.names.splice(index, 1);
					this.updateNamesList();
					this.drawWheel();
				});
			});
		}
	}

	private drawWheel() {
		if (!this.ctx) return;

		const centerX = this.canvas.width / 2;
		const centerY = this.canvas.height / 2;
		const radius = Math.min(centerX, centerY) - 10;

		// Clear canvas
		this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

		if (this.names.length === 0) {
			// Draw empty wheel
			this.ctx.beginPath();
			this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
			this.ctx.fillStyle = '#f0f0f0';
			this.ctx.fill();
			this.ctx.strokeStyle = '#333';
			this.ctx.lineWidth = 4;
			this.ctx.stroke();

			// Draw text
			this.ctx.fillStyle = '#666';
			this.ctx.font = '16px Arial';
			this.ctx.textAlign = 'center';
			this.ctx.textBaseline = 'middle';
			this.ctx.fillText('Add names to create the wheel', centerX, centerY);
			
			this.spinButton.disabled = true;
			this.spinButton.style.opacity = '0.5';
			return;
		}

		this.spinButton.disabled = false;
		this.spinButton.style.opacity = '1';

		// Draw wheel segments
		const segmentAngle = (2 * Math.PI) / this.names.length;
		
		this.names.forEach((name, index) => {
			const startAngle = index * segmentAngle + this.currentRotation;
			const endAngle = (index + 1) * segmentAngle + this.currentRotation;

			// Draw segment
			this.ctx.beginPath();
			this.ctx.moveTo(centerX, centerY);
			this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
			this.ctx.closePath();
			this.ctx.fillStyle = this.colors[index % this.colors.length];
			this.ctx.fill();
			this.ctx.strokeStyle = '#333';
			this.ctx.lineWidth = 2;
			this.ctx.stroke();

			// Draw text
			const textAngle = startAngle + segmentAngle / 2;
			const textRadius = radius * 0.7;
			const textX = centerX + Math.cos(textAngle) * textRadius;
			const textY = centerY + Math.sin(textAngle) * textRadius;

			this.ctx.save();
			this.ctx.translate(textX, textY);
			this.ctx.rotate(textAngle + Math.PI / 2);
			this.ctx.fillStyle = '#333';
			this.ctx.font = 'bold 12px Arial';
			this.ctx.textAlign = 'center';
			this.ctx.textBaseline = 'middle';
			
			// Split long names into multiple lines
			const maxLength = 8;
			if (name.length > maxLength) {
				const words = name.split(' ');
				const lines = [];
				let currentLine = '';
				
				for (const word of words) {
					if ((currentLine + word).length <= maxLength) {
						currentLine += (currentLine ? ' ' : '') + word;
					} else {
						if (currentLine) lines.push(currentLine);
						currentLine = word;
					}
				}
				if (currentLine) lines.push(currentLine);
				
				lines.forEach((line, i) => {
					this.ctx.fillText(line, 0, i * 14 - (lines.length - 1) * 7);
				});
			} else {
				this.ctx.fillText(name, 0, 0);
			}
			
			this.ctx.restore();
		});

		// Draw center circle
		this.ctx.beginPath();
		this.ctx.arc(centerX, centerY, 20, 0, 2 * Math.PI);
		this.ctx.fillStyle = '#333';
		this.ctx.fill();
		this.ctx.strokeStyle = '#fff';
		this.ctx.lineWidth = 3;
		this.ctx.stroke();
	}

	private spinWheel() {
		if (this.isSpinning || this.names.length === 0) return;

		this.isSpinning = true;
		this.spinButton.disabled = true;
		this.spinButton.textContent = 'Spinning...';
		this.spinButton.style.opacity = '0.7';

		// Generate random rotation (multiple full rotations + random angle)
		const fullRotations = 5 + Math.random() * 5; // 5-10 full rotations
		const randomAngle = Math.random() * 2 * Math.PI;
		this.targetRotation = this.currentRotation + fullRotations * 2 * Math.PI + randomAngle;

		// Start animation
		this.animateWheel();
	}

	private animateWheel() {
		const startTime = Date.now();
		const duration = 3000; // 3 seconds animation
		
		const animate = () => {
			const elapsed = Date.now() - startTime;
			const progress = Math.min(elapsed / duration, 1);
			
			// Use easing function for smooth deceleration
			const easeOut = 1 - Math.pow(1 - progress, 3);
			this.currentRotation = this.targetRotation * easeOut;
			
			this.drawWheel();
			
			if (progress < 1) {
				this.animationId = requestAnimationFrame(animate);
			} else {
				// Animation complete
				this.currentRotation = this.targetRotation;
				this.drawWheel();
				this.onSpinComplete();
			}
		};

		animate();
	}

	private onSpinComplete() {
		// Clean up animation
		if (this.animationId) {
			cancelAnimationFrame(this.animationId);
			this.animationId = null;
		}
		
		this.isSpinning = false;
		this.spinButton.disabled = false;
		this.spinButton.textContent = 'Spin the Wheel!';
		this.spinButton.style.opacity = '1';

		// Calculate the winning segment
		// Since pointer is at 180 degrees (left side), we need to adjust the calculation
		const segmentAngle = (2 * Math.PI) / this.names.length;
		const normalizedAngle = (this.currentRotation % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
		// Adjust for pointer position (180 degrees = left side)
		const adjustedAngle = (normalizedAngle - Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
		const winningIndex = Math.floor(adjustedAngle / segmentAngle) % this.names.length;
		const winner = this.names[winningIndex];

		// Highlight the winning segment
		this.highlightWinner(winningIndex);

		// Show winner notification
		const notification = document.createElement('div');
		notification.style.position = 'fixed';
		notification.style.top = '50%';
		notification.style.left = '50%';
		notification.style.transform = 'translate(-50%, -50%)';
		notification.style.backgroundColor = '#4CAF50';
		notification.style.color = 'white';
		notification.style.padding = '20px 40px';
		notification.style.borderRadius = '10px';
		notification.style.fontSize = '24px';
		notification.style.fontWeight = 'bold';
		notification.style.zIndex = '1000';
		notification.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
		notification.textContent = `🎉 Winner: ${winner}! 🎉`;
		
		document.body.appendChild(notification);

		setTimeout(() => {
			document.body.removeChild(notification);
			this.removeHighlight();
		}, 3000);
	}

	private highlightWinner(index: number) {
		// Redraw wheel with highlighted segment
		this.drawWheel();
		
		// Draw highlight effect
		if (!this.ctx) return;
		
		const centerX = this.canvas.width / 2;
		const centerY = this.canvas.height / 2;
		const radius = Math.min(centerX, centerY) - 10;
		const segmentAngle = (2 * Math.PI) / this.names.length;
		const startAngle = index * segmentAngle + this.currentRotation;
		const endAngle = (index + 1) * segmentAngle + this.currentRotation;

		// Draw highlight
		this.ctx.beginPath();
		this.ctx.moveTo(centerX, centerY);
		this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
		this.ctx.closePath();
		this.ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
		this.ctx.fill();
		this.ctx.strokeStyle = '#FFD700';
		this.ctx.lineWidth = 4;
		this.ctx.stroke();
	}

	private removeHighlight() {
		// Simply redraw the wheel without highlight
		this.drawWheel();
	}
}
