import { ClusterEnum } from '../../enum/cluster.enum';

export interface AdminServerClusterConfig {
    readonly cluster: ClusterEnum;
    readonly name: string;
    readonly url: string;
}
