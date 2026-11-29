import styles from './Switch.module.css';

const Switch = (props: {
    switchKey?: string;
    label: string;
    checked: boolean;
    onChangeHandler: () => void;
}) => {
    return (
        <label class={styles.switch} role="switch" id={props.switchKey}>
            {props.label}
            <input
                class={styles.checkbox}
                type="checkbox"
                checked={props.checked}
                onChange={props.onChangeHandler}
            />
            <div class={styles.slider}></div>
        </label>
    );
};

export default Switch;
