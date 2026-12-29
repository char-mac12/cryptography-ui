import { Component, type ErrorInfo, type ReactNode } from 'react';
import './ErrorBoundary.css';

type ErrorBoundaryProps = {
    children: ReactNode;
    /** Short name of what is wrapped, e.g. "Vigenère Cipher", for the message. */
    label?: string;
};

type ErrorBoundaryState = {
    error: Error | null;
};

/**
 * Catches render errors in a tool so a single bad input can't blank the whole
 * site. Give it a `key` that changes with the route (e.g. the tool id) so it
 * resets when the user moves to another tool.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = { error: null };

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Tool crashed:', error, info.componentStack);
    }

    reset = () => {
        this.setState({ error: null });
    };

    render() {
        const { error } = this.state;

        if (!error) {
            return this.props.children;
        }

        return (
            <div className="error-boundary" role="alert">
                <h2>Something went wrong{this.props.label ? ` in ${this.props.label}` : ''}</h2>
                <p>
                    This part of the page hit an error and stopped. The rest of
                    the site still works, so you can try again or pick another tool.
                </p>
                <pre className="error-boundary-message">{error.message}</pre>
                <button type="button" onClick={this.reset}>
                    Try again
                </button>
            </div>
        );
    }
}

export default ErrorBoundary;
